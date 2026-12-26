# Portfolio

    npm install
    npm run dev      # local site
    npm test         # pipeline logic

## Project list

A repo is listed if it is public, yours, not a fork or archived, and has a
`portfolio.json`. A web app also needs a `Dockerfile` at its root that builds:

    { "title": "My App", "description": "What it does.", "port": 3000 }

A Windows app needs no Dockerfile. Its page links to the latest GitHub release, if any:

    { "title": "My Tool", "description": "What it does.", "type": "windows" }

For a demo, add `public/demos/<slug>.gif` to this site. A smaller
`<slug>.mobile.gif` beside it is shown on phones instead.

`GITHUB_OWNER=<username> npm run collect` rewrites `src/data/projects.json`,
replacing the placeholders. It needs Docker running, and building executes each
listed repo's Dockerfile.

The daily workflow uploads the list as an artifact. Publishing images and
deploying the site are not set up yet.
