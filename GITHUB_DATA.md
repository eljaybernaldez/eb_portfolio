# GitHub analytics and profile image

The portfolio uses the public account `eljaybernaldez`.

## Data sources

- `https://api.github.com/users/eljaybernaldez` supplies the public repository count.
- `https://api.github.com/users/eljaybernaldez/repos` supplies repository names, stars, primary languages, fork status, and update dates. Pages are followed using GitHub's `Link` response header; stars are summed only after the complete public repository list loads.
- `https://github-contributions-api.jogruber.de/v4/eljaybernaldez?y=all` supplies daily counts from the contribution calendar displayed on the public GitHub profile. The dashboard sums its daily records through the visitor's current date. It shows the earliest year included in the response beside the overall contribution count and shows missing values as unavailable.

GitHub's unauthenticated REST API has a 60-request-per-hour limit per client IP. The contribution endpoint documents a 10-request-per-10-second limit per IP and caches its scraped profile data for up to one hour. The browser caches successful API responses in local storage for 30 minutes and shares in-flight requests. If a source is unavailable or rate limited, its metrics display as unavailable and the page offers a retry. Contribution data can therefore lag behind GitHub by the source cache window.

No GitHub token is needed or included in the frontend. If contribution data is later moved to GitHub GraphQL for a different scope, keep its credential in a server-side environment secret and proxy the request through a backend; never put a personal access token in a `VITE_*` variable or browser bundle. GitHub GraphQL authentication guidance: <https://docs.github.com/en/graphql/guides/forming-calls-with-graphql>.

## Profile photo

The unedited profile photograph is stored at `public/images/profile-photo.jpg` and is sourced from the linked GitHub account's profile image. Replace that file with a preferred personal photograph while keeping the same filename. See `public/images/README.md`.
