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
automatic deployment are not set up yet.

## Deploy

The site is static, so nginx only serves the built files.

    npm ci
    npm test
    npm run build
    rm -r dist/landing    # old design drafts, not for publishing
    scp -r dist/. user@server:/var/www/portfolio/

`/var/www/portfolio` must exist and be writable by that user. Copying does not
delete files left over from an earlier deploy.
