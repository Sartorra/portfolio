// Turns a repo's portfolio.json into a project entry, or throws if it is invalid.
export function toProject(repo, manifest) {
  const { title, description, port, type = 'web' } = manifest ?? {};
  if (typeof title !== 'string' || !title.trim()) throw new Error('title must be a non-empty string');
  if (typeof description !== 'string') throw new Error('description must be a string');
  if (type !== 'web' && type !== 'windows') throw new Error('type must be "web" or "windows"');
  if (type === 'web' && (!Number.isInteger(port) || port < 1 || port > 65535)) throw new Error('port must be 1-65535');
  // Lowercase and hyphens only, so the slug also works as a subdomain.
  const slug = repo.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const kind = type === 'windows' ? { type } : { port };
  return { slug, title, description, ...kind, ...(repo.language && { language: repo.language }), repo: repo.html_url };
}

export async function listRepos(owner, request) {
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await request(`/users/${owner}/repos?type=owner&per_page=100&page=${page}`);
    repos.push(...batch);
    if (batch.length < 100) return repos.filter((r) => !r.fork && !r.archived && !r.private);
  }
}

// request returns null for a missing file or release; build throws when the image does not build.
export async function collect(owner, { request, build, log = console.log }) {
  const projects = [];
  for (const repo of await listRepos(owner, request)) {
    // Outside the try: an API failure must stop the run, not drop the repo.
    const file = await request(`/repos/${owner}/${repo.name}/contents/portfolio.json`);
    if (!file) continue;
    let project;
    try {
      const manifest = JSON.parse(Buffer.from(file.content, 'base64').toString('utf8'));
      project = toProject(repo, manifest);
      // A Windows app cannot run in a container, so there is nothing to build.
      if (project.type !== 'windows') await build(repo);
    } catch (error) {
      log(`skipped ${repo.name}: ${error.message}`);
      continue;
    }
    if (project.type === 'windows') {
      const release = await request(`/repos/${owner}/${repo.name}/releases/latest`);
      if (release) project.download = release.html_url;
    }
    projects.push(project);
    log(`ok      ${repo.name}`);
  }
  return projects.sort((a, b) => a.slug.localeCompare(b.slug));
}
