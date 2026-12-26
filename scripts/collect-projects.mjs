import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { collect } from './lib.mjs';

const owner = process.env.GITHUB_OWNER;
if (!owner) throw new Error('Set GITHUB_OWNER to your GitHub username');
const token = process.env.GITHUB_TOKEN;

async function request(path) {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'portfolio-collector',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  if (response.status === 404 && (path.endsWith('/portfolio.json') || path.endsWith('/releases/latest'))) return null;
  if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${path}`);
  return response.json();
}

// Building runs the repo's Dockerfile, so only your own non-fork repos reach this.
function build(repo) {
  // Keep the token out of the build's environment.
  const { GITHUB_TOKEN, ...env } = process.env;
  execFileSync('docker', ['build', '--tag', `portfolio-check/${repo.name.toLowerCase()}`, `${repo.clone_url}#${repo.default_branch}`], {
    stdio: 'inherit',
    timeout: 10 * 60 * 1000,
    env,
  });
}

const projects = await collect(owner, { request, build });
writeFileSync(new URL('../src/data/projects.json', import.meta.url), JSON.stringify(projects, null, 2) + '\n');
console.log(`Wrote ${projects.length} project(s)`);
