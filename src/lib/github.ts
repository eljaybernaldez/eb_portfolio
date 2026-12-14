const username = 'eljaybernaldez'
const cacheTtl = 30 * 60 * 1000
const cachePrefix = 'portfolio:github:v1:'

export type ContributionDay = {
  date: string
  count: number
  level: number
}

export type GitHubProfile = {
  public_repos: number
  html_url: string
}

export type GitHubRepository = {
  name: string
  html_url: string
  description: string | null
  stargazers_count: number
  language: string | null
  fork: boolean
  updated_at: string
}

export type GitHubData = {
  profile?: GitHubProfile
  repositories?: GitHubRepository[]
  contributions?: ContributionDay[]
  errors: string[]
}

type CacheEntry<T> = { savedAt: number; value: T }
const inFlight = new Map<string, Promise<unknown>>()

function readCache<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(cachePrefix + key)
    if (!raw) return undefined
    const entry = JSON.parse(raw) as CacheEntry<T>
    if (Date.now() - entry.savedAt > cacheTtl) {
      localStorage.removeItem(cachePrefix + key)
      return undefined
    }
    return entry.value
  } catch {
    return undefined
  }
}

function writeCache<T>(key: string, value: T) {
  try {
    localStorage.setItem(cachePrefix + key, JSON.stringify({ savedAt: Date.now(), value }))
  } catch {
    // Storage can be unavailable or full; live data still works without it.
  }
}

async function fetchJson<T>(url: string, cacheKey: string, force: boolean): Promise<T> {
  if (!force) {
    const cached = readCache<T>(cacheKey)
    if (cached !== undefined) return cached
  }

  const existing = inFlight.get(cacheKey)
  if (existing) return existing as Promise<T>

  const request = (async () => {
    const response = await fetch(url, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!response.ok) {
      if (response.status === 403 || response.status === 429) {
        const reset = response.headers.get('x-ratelimit-reset')
        const resetText = reset
          ? ` Try again after ${new Date(Number(reset) * 1000).toLocaleTimeString()}.`
          : ''
        const service = cacheKey === 'contributions' ? 'Contribution data service' : 'GitHub API'
        throw new Error(`${service} rate limit reached.${resetText}`)
      }
      throw new Error(`Request failed (${response.status}).`)
    }
    const value = (await response.json()) as T
    writeCache(cacheKey, value)
    return value
  })()

  inFlight.set(cacheKey, request)
  try {
    return await request
  } finally {
    inFlight.delete(cacheKey)
  }
}

function nextPage(linkHeader: string | null): string | undefined {
  if (!linkHeader) return undefined
  const nextLink = linkHeader.split(',').find((part) => part.includes('rel="next"'))
  return nextLink?.match(/<([^>]+)>/)?.[1]
}

async function fetchRepositories(force: boolean): Promise<GitHubRepository[]> {
  const cacheKey = 'repositories'
  if (!force) {
    const cached = readCache<GitHubRepository[]>(cacheKey)
    if (cached !== undefined) return cached
  }

  const existing = inFlight.get(cacheKey)
  if (existing) return existing as Promise<GitHubRepository[]>

  const request = (async () => {
    const pages: GitHubRepository[] = []
    let url: string | undefined = `https://api.github.com/users/${username}/repos?per_page=100&sort=updated&type=owner`
    while (url) {
      const response = await fetch(url, {
        headers: { Accept: 'application/vnd.github+json' },
      })
      if (!response.ok) {
        if (response.status === 403 || response.status === 429) {
          const reset = response.headers.get('x-ratelimit-reset')
          const resetText = reset
            ? ` Try again after ${new Date(Number(reset) * 1000).toLocaleTimeString()}.`
            : ''
          throw new Error(`GitHub API rate limit reached.${resetText}`)
        }
        throw new Error(`Repository request failed (${response.status}).`)
      }
      const page = (await response.json()) as GitHubRepository[]
      if (!Array.isArray(page)) throw new Error('GitHub returned an unexpected repository response.')
      pages.push(...page)
      url = nextPage(response.headers.get('link'))
    }
    writeCache(cacheKey, pages)
    return pages
  })()
  inFlight.set(cacheKey, request)
  try {
    return await request
  } finally {
    inFlight.delete(cacheKey)
  }
}

async function fetchContributions(force: boolean): Promise<ContributionDay[]> {
  const raw = await fetchJson<unknown>(
    `https://github-contributions-api.jogruber.de/v4/${username}?y=all`,
    'contributions',
    force,
  )
  if (!raw || typeof raw !== 'object' || !('contributions' in raw)) {
    throw new Error('Contribution data was unavailable.')
  }
  const entries = (raw as { contributions: unknown }).contributions
  if (!Array.isArray(entries)) throw new Error('Contribution data had an unexpected format.')
  const days = entries.filter(
    (entry): entry is ContributionDay =>
      Boolean(entry) &&
      typeof entry === 'object' &&
      /^\d{4}-\d{2}-\d{2}$/.test((entry as ContributionDay).date) &&
      Number.isInteger((entry as ContributionDay).count) &&
      (entry as ContributionDay).count >= 0 &&
      Number.isInteger((entry as ContributionDay).level) &&
      (entry as ContributionDay).level >= 0 &&
      (entry as ContributionDay).level <= 4,
  )
  if (!days.length) throw new Error('Contribution history was empty.')
  if (days.length !== entries.length || new Set(days.map((day) => day.date)).size !== days.length) {
    throw new Error('Contribution history contained incomplete or duplicate daily records.')
  }
  return days.sort((left, right) => left.date.localeCompare(right.date))
}

export async function loadGitHubData(force = false): Promise<GitHubData> {
  const [profile, repositories, contributions] = await Promise.allSettled([
    fetchJson<GitHubProfile>(`https://api.github.com/users/${username}`, 'profile', force),
    fetchRepositories(force),
    fetchContributions(force),
  ])

  const errors: string[] = []
  if (profile.status === 'rejected') errors.push(`Profile: ${errorMessage(profile.reason)}`)
  if (repositories.status === 'rejected') errors.push(`Repositories: ${errorMessage(repositories.reason)}`)
  if (contributions.status === 'rejected') errors.push(`Contributions: ${errorMessage(contributions.reason)}`)

  return {
    ...(profile.status === 'fulfilled' ? { profile: profile.value } : {}),
    ...(repositories.status === 'fulfilled' ? { repositories: repositories.value } : {}),
    ...(contributions.status === 'fulfilled' ? { contributions: contributions.value } : {}),
    errors,
  }
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unable to load data.'
}
