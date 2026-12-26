# Portfolio

    npm install
    npm run dev      # local site
    npm test         # pipeline logic

## Project list

A repo is listed if it is public, yours, not a fork or archived, has a `Dockerfile`
at its root that builds, and has this `portfolio.json`:

    { "title": "My App", "description": "What it does.", "port": 3000 }

`GITHUB_OWNER=<username> npm run collect` rewrites `src/data/projects.json`,
replacing the placeholders. It needs Docker running, and building executes each
listed repo's Dockerfile.

The daily workflow uploads the list as an artifact. Publishing images and
deploying the site are not set up yet.
