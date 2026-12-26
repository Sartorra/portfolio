import test from 'node:test';
import assert from 'node:assert/strict';
import { collect, toProject } from '../scripts/lib.mjs';

const repo = (name, extra) => ({ name, html_url: `https://github.com/me/${name}`, ...extra });
const file = (data) => ({ content: Buffer.from(JSON.stringify(data)).toString('base64') });
const good = { title: 'T', description: 'D', port: 80 };

test('rejects a bad port and makes a subdomain-safe slug', () => {
  assert.throws(() => toProject(repo('a'), { ...good, port: '80' }));
  assert.equal(toProject(repo('My_App.js'), good).slug, 'my-app-js');
});

test('keeps only opted-in repos that build', async () => {
  const repos = [repo('works'), repo('no-manifest'), repo('broken'), repo('forked', { fork: true })];
  const built = [];
  const projects = await collect('me', {
    request: async (path) => {
      if (path.startsWith('/users/')) return repos;
      return path.includes('no-manifest') ? null : file(good);
    },
    build: async ({ name }) => {
      built.push(name);
      if (name === 'broken') throw new Error('build failed');
    },
    log: () => {},
  });
  assert.deepEqual(projects.map((p) => p.slug), ['works']);
  assert.deepEqual(built, ['works', 'broken']);
});

test('a Windows app is listed without a build, with its latest release', async () => {
  const projects = await collect('me', {
    request: async (path) => {
      if (path.startsWith('/users/')) return [repo('tool', { language: 'C#' })];
      if (path.endsWith('/releases/latest')) return { html_url: 'https://example.com/release' };
      return file({ title: 'T', description: 'D', type: 'windows' });
    },
    build: async () => assert.fail('should not build'),
    log: () => {},
  });
  assert.equal(projects[0].download, 'https://example.com/release');
  assert.equal(projects[0].language, 'C#');
});

test('an API failure stops the run', async () => {
  const request = async (path) => {
    if (path.startsWith('/users/')) return [repo('a')];
    throw new Error('GitHub returned 403');
  };
  await assert.rejects(collect('me', { request, build: async () => {}, log: () => {} }), /403/);
});
