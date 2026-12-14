import { useEffect, useMemo, useState } from 'react'
import { loadGitHubData, type ContributionDay, type GitHubData } from '../lib/github'

const username = 'eljaybernaldez'

function localDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function shiftDate(date: Date, days: number) {
  const shifted = new Date(date)
  shifted.setDate(shifted.getDate() + days)
  return shifted
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

function contributionLabel(count: number) {
  return `${count} ${count === 1 ? 'contribution' : 'contributions'}`
}

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value)
}

function buildCalendar(days: ContributionDay[], today: Date) {
  const byDate = new Map(days.map((day) => [day.date, day]))
  const firstDay = shiftDate(today, -364)
  const start = shiftDate(firstDay, -firstDay.getDay())
  const dateKeys: string[] = []
  for (let date = start; date <= today; date = shiftDate(date, 1)) {
    dateKeys.push(localDateKey(date))
  }
  const weeks: string[][] = []
  for (let index = 0; index < dateKeys.length; index += 7) {
    weeks.push(dateKeys.slice(index, index + 7))
  }
  const months = weeks.map((week) => {
    const first = week.find((date) => date.slice(-2) === '01')
    return first ? new Intl.DateTimeFormat(undefined, { month: 'short' }).format(new Date(`${first}T12:00:00`)) : ''
  })
  return { byDate, weeks, months, firstDayKey: localDateKey(firstDay) }
}

function currentStreak(days: ContributionDay[], todayKey: string): number | undefined {
  const byDate = new Map(days.map((day) => [day.date, day.count]))
  const today = new Date(`${todayKey}T12:00:00`)
  const yesterdayKey = localDateKey(shiftDate(today, -1))
  if (!byDate.has(todayKey) || !byDate.has(yesterdayKey)) return undefined

  let cursor = byDate.get(todayKey)! > 0 ? today : shiftDate(today, -1)
  const firstKey = localDateKey(cursor)
  if (!byDate.has(firstKey)) return undefined
  if (byDate.get(firstKey) === 0) return 0
  let streak = 0
  while (true) {
    const dateKey = localDateKey(cursor)
    if (!byDate.has(dateKey)) return undefined
    if (byDate.get(dateKey) === 0) return streak
    streak += 1
    cursor = shiftDate(cursor, -1)
  }
}

function totalForPeriod(days: ContributionDay[], startKey: string, endKey: string): number | undefined {
  const byDate = new Map(days.map((day) => [day.date, day.count]))
  let total = 0
  for (let date = new Date(`${startKey}T12:00:00`); localDateKey(date) <= endKey; date = shiftDate(date, 1)) {
    const key = localDateKey(date)
    if (!byDate.has(key)) return undefined
    total += byDate.get(key)!
  }
  return total
}

function getMonthlyTotals(days: ContributionDay[], today: Date) {
  const byDate = new Map(days.map((day) => [day.date, day.count]))
  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 11 + index, 1)
    const year = date.getFullYear()
    const month = date.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    let total = 0
    let complete = true
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateKey = localDateKey(new Date(year, month, day))
      if (dateKey > localDateKey(today)) break
      if (!byDate.has(dateKey)) complete = false
      else total += byDate.get(dateKey)!
    }
    return {
      label: new Intl.DateTimeFormat(undefined, { month: 'short' }).format(date),
      month: new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date),
      total: complete ? total : undefined,
    }
  })
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="github-stat">
      <span className="github-stat-label">{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Heatmap({ days, today }: { days: ContributionDay[]; today: Date }) {
  const { byDate, weeks, months, firstDayKey } = useMemo(() => buildCalendar(days, today), [days, today])
  const todayKey = localDateKey(today)
  const activity = totalForPeriod(days, firstDayKey, todayKey)
  const startLabel = formatDate(firstDayKey)

  return (
    <div className="heatmap-scroll" role="region" aria-label="Contribution calendar; scroll horizontally on small screens" tabIndex={0}>
      <div className="heatmap-inner">
        <div className="heatmap-months" aria-hidden="true">
          <span className="heatmap-label-spacer" />
          <div className="heatmap-month-grid" style={{ gridTemplateColumns: `repeat(${weeks.length}, 11px)` }}>
            {months.map((month, index) => <span key={`${month}-${index}`}>{month}</span>)}
          </div>
        </div>
        <div className="heatmap-main">
          <div className="heatmap-weekdays" aria-hidden="true">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>
          <div
            className="heatmap-grid"
            role="img"
            aria-label={activity !== undefined
              ? `${formatNumber(activity)} contributions from ${startLabel} through ${formatDate(todayKey)}`
              : `Contribution activity from ${startLabel} through ${formatDate(todayKey)}; some daily records are unavailable`}
            style={{ gridTemplateColumns: `repeat(${weeks.length}, 8px)` }}
          >
            {weeks.flatMap((week, weekIndex) => week.map((date, dayIndex) => {
              const outsideRange = date < firstDayKey
              const entry = byDate.get(date)
              const label = entry
                ? `${formatDate(date)}: ${contributionLabel(entry.count)}`
                : `${formatDate(date)}: activity unavailable`
              return (
                <span
                  className={`heatmap-cell${entry ? ` level-${Math.min(entry.level, 4)}` : ' unavailable'}${outsideRange ? ' outside-range' : ''}`}
                  key={`${weekIndex}-${dayIndex}`}
                  title={label}
                  aria-label={label}
                />
              )
            }))}
          </div>
        </div>
      </div>
    </div>
  )
}

function MonthlyChart({ days, today }: { days: ContributionDay[]; today: Date }) {
  const months = getMonthlyTotals(days, today)
  const maximum = Math.max(1, ...months.map((month) => month.total ?? 0))
  return (
    <div className="monthly-chart" role="img" aria-label="Daily contributions grouped by month for the last twelve months">
      {months.map((month) => (
        <div className="monthly-column" key={month.month} title={`${month.month}: ${month.total === undefined ? 'activity unavailable' : contributionLabel(month.total)}`}>
          <div className="monthly-track">
            {month.total === undefined
              ? <span className="monthly-unavailable" />
              : <span style={{ height: `${Math.max(month.total ? 5 : 0, (month.total / maximum) * 100)}%` }} />}
          </div>
          <span className="monthly-label">{month.label}</span>
        </div>
      ))}
    </div>
  )
}

function GitHubAnalytics() {
  const [data, setData] = useState<GitHubData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  async function refresh(force = false) {
    if (force) setRefreshing(true)
    else setLoading(true)
    const result = await loadGitHubData(force)
    setData(result)
    setLoading(false)
    setRefreshing(false)
  }

  useEffect(() => {
    void refresh()
  }, [])

  const today = useMemo(() => new Date(new Date().toDateString()), [data])
  const todayKey = localDateKey(today)
  const days = data?.contributions ?? []
  const repositories = data?.repositories
  const currentYear = String(today.getFullYear())
  const yearTotal = totalForPeriod(days, `${currentYear}-01-01`, todayKey)
  const visibleStartYear = days[0]?.date.slice(0, 4)
  const allVisibleContributions = visibleStartYear
    ? totalForPeriod(days, `${visibleStartYear}-01-01`, todayKey)
    : undefined
  const streak = days.length ? currentStreak(days, todayKey) : undefined
  const totalStars = repositories?.reduce((sum, repository) => sum + repository.stargazers_count, 0)
  const ownedRepositories = repositories?.filter((repository) => !repository.fork).length
  const forkRepositories = repositories?.filter((repository) => repository.fork).length
  const languageCounts = repositories?.reduce<Record<string, number>>((counts, repository) => {
    if (repository.language) counts[repository.language] = (counts[repository.language] ?? 0) + 1
    return counts
  }, {})
  const languages = Object.entries(languageCounts ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const maxLanguageCount = Math.max(1, ...languages.map(([, count]) => count))
  const recentRepositories = repositories
    ?.slice()
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, 3)

  return (
    <section className="content-section github-section" aria-labelledby="github-heading">
      <p className="section-eyebrow">01 <span>/</span> OPEN SOURCE ACTIVITY</p>
      <div className="section-heading-row">
        <h2 id="github-heading">GitHub Activity</h2>
        <a href={`https://github.com/${username}`} target="_blank" rel="noreferrer">@{username}</a>
      </div>

      {loading && !data && <p className="github-status">Loading public GitHub data…</p>}

      <div className="github-stats" aria-live="polite">
        <Stat label={visibleStartYear ? `Contributions since ${visibleStartYear}` : 'Contributions'} value={allVisibleContributions !== undefined ? formatNumber(allVisibleContributions) : loading ? 'Loading…' : 'Unavailable'} />
        <Stat label={`${today.getFullYear()} contributions`} value={yearTotal !== undefined ? formatNumber(yearTotal) : loading ? 'Loading…' : 'Unavailable'} />
        <Stat label="Public repositories" value={data?.profile ? formatNumber(data.profile.public_repos) : loading ? 'Loading…' : 'Unavailable'} />
        <Stat label="Public stars" value={totalStars !== undefined ? formatNumber(totalStars) : loading ? 'Loading…' : 'Unavailable'} />
        <Stat label="Current streak" value={streak !== undefined ? `${streak} ${streak === 1 ? 'day' : 'days'}` : loading ? 'Loading…' : 'Unavailable'} />
      </div>

      {days.length > 0 ? (
        <>
          <div className="heatmap-heading">
            <h3>Daily contributions</h3>
            <span>Last 12 months</span>
          </div>
          <Heatmap days={days} today={today} />
          <div className="heatmap-legend" aria-label="Contribution intensity legend">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((level) => <i className={`heatmap-cell level-${level}`} key={level} aria-hidden="true" />)}
            <span>More</span>
          </div>
          <p className="data-note">
            Counts reflect activity shown on the public GitHub profile, through the{' '}
            <a href="https://github.com/grubersjoe/github-contributions-api" target="_blank" rel="noreferrer">
              contribution data source
            </a>
            ; its cache may be up to one hour old.
          </p>
        </>
      ) : (
        <p className="github-status">{loading ? 'Contribution history is loading…' : 'Contribution history is unavailable.'}</p>
      )}

      <div className="github-analytics-grid">
        <section className="analytics-block" aria-labelledby="monthly-heading">
          <h3 id="monthly-heading">Contributions over time</h3>
          {days.length > 0 ? <MonthlyChart days={days} today={today} /> : <p className="github-status">Unavailable</p>}
        </section>

        <section className="analytics-block" aria-labelledby="repositories-heading">
          <h3 id="repositories-heading">Repository distribution</h3>
          {repositories ? (
            <>
              <div className="repo-distribution" role="img" aria-label={`${ownedRepositories} original repositories and ${forkRepositories} forks`}>
                <span className="repo-original" style={{ width: `${repositories.length ? (ownedRepositories! / repositories.length) * 100 : 0}%` }} />
                <span className="repo-forks" style={{ width: `${repositories.length ? (forkRepositories! / repositories.length) * 100 : 0}%` }} />
              </div>
              <div className="distribution-labels">
                <span>{ownedRepositories} original</span>
                <span>{forkRepositories} forks</span>
              </div>
            </>
          ) : <p className="github-status">Unavailable</p>}
        </section>

        <section className="analytics-block" aria-labelledby="languages-heading">
          <h3 id="languages-heading">Most-used languages</h3>
          {repositories ? languages.length ? (
            <ul className="language-list">
              {languages.map(([language, count]) => (
                <li key={language}>
                  <span>{language}</span><span className="language-meter"><i style={{ width: `${(count / maxLanguageCount) * 100}%` }} /></span><span>{count}</span>
                </li>
              ))}
            </ul>
          ) : <p className="github-status">No primary languages reported by GitHub.</p> : <p className="github-status">Unavailable</p>}
          <p className="data-note">Based on each public repository&apos;s primary language.</p>
        </section>

        <section className="analytics-block" aria-labelledby="recent-heading">
          <h3 id="recent-heading">Recently updated</h3>
          {recentRepositories ? (
            <ul className="recent-repositories">
              {recentRepositories.map((repository) => (
                <li key={repository.html_url}>
                  <a href={repository.html_url} target="_blank" rel="noreferrer">{repository.name}</a>
                  <time dateTime={repository.updated_at}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(repository.updated_at))}</time>
                </li>
              ))}
            </ul>
          ) : <p className="github-status">Unavailable</p>}
        </section>
      </div>

      {data?.errors.map((error) => <p className="github-error" key={error}>{error}</p>)}
      {data?.errors.length ? <button className="refresh-button" type="button" disabled={refreshing} onClick={() => void refresh(true)}>{refreshing ? 'Refreshing…' : 'Retry GitHub data'}</button> : null}
    </section>
  )
}

export default GitHubAnalytics
