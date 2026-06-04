# OpenSourceHub — Find Your First Contribution

🌐 **Live Site:** [opensourcehub.netlify.app](https://opensourchub.netlify.app/)
A live aggregator that helps developers discover beginner-friendly open source projects, dynamically filtered through GitHub's REST API.

---

## Overview

OpenSourceHub indexes GitHub repositories with open issues suited for first-time contributors. It surfaces projects by topic, language, and sorting criteria, with real-time search and a bookmarking system.

---

## Features

- **Live GitHub data** — fetches repositories and issues via the GitHub REST API v3
- **Search** — query repositories by name, language, or stack keywords
- **Topic filters** — Web System, CLI Utilities, Data Engineering, AI/ML, SecOps, DevTools, Documentation
- **Language filters** — JavaScript, Python, TypeScript, Rust, Go, Ruby
- **Sort options** — by stars, recent updates, issue volume, or fork count
- **Bookmarks** — save repositories to a persistent side drawer for later reference
- **Live counters** — displays total indexed repositories, resolvable issues, and core technologies at a glance
- **Pagination** — paginated results grid for browsing large result sets

---

## Tech Stack

- Vanilla HTML, CSS, JavaScript (no framework dependencies)
- Google Fonts — Syne + DM Mono
- GitHub REST API v3

---

## File Structure

```
├── index.html   # App shell and layout
├── style.css    # Styles (imported via link tag)
└── script.js    # App logic (appEngine)
```

---

## Getting Started

Since this is a static site, no build step is required.

1. Clone or download the repository.
2. Open `index.html` in a browser, or serve it with any static file server:

```bash
npx serve .
# or
python -m http.server 8080
```

> **Note:** The GitHub API has a rate limit of 60 unauthenticated requests/hour. To increase this limit, add a personal access token to `script.js`.

---

## Usage

- Use the **search bar** to filter repositories by keyword.
- Click **topic** or **language chips** to narrow results by category.
- Use the **sort dropdown** to reorder results.
- Click **Refresh** to force a fresh data fetch.
- Click the bookmark icon on an

## License

MIT — see [LICENSE](./LICENSE) for details.
