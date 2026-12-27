import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { collectData, generateCards, renderStats } from './generate-profile-cards.mjs';
import { content, renderBanner, renderBannerMobile, renderButton, renderNow, renderNowMobile, renderTools } from './generate-brand-assets.mjs';

function mockGitHub({ incomplete = false, failProfile = false } = {}) {
  return async url => {
    const endpoint = new URL(url);
    if (failProfile && endpoint.pathname === '/users/example') return { ok: false, status: 403 };
    let payload;
    if (endpoint.pathname === '/users/example') payload = { followers: 8 };
    else if (endpoint.pathname === '/users/example/repos') payload = [
      { name: 'original', owner: { login: 'example' }, private: false, fork: false, stargazers_count: 3, forks_count: 1 },
      { name: 'fork', owner: { login: 'example' }, private: false, fork: true, stargazers_count: 100, forks_count: 20 },
      { name: 'private', owner: { login: 'example' }, private: true, fork: false, stargazers_count: 200, forks_count: 30 },
    ];
    else if (endpoint.pathname.startsWith('/search/')) {
      assert.match(endpoint.searchParams.get('q'), /is:public/);
      assert.match(endpoint.searchParams.get('q'), /2025-10-10\.\.2026-10-10/);
      payload = { total_count: endpoint.pathname.endsWith('commits') ? 12 : 2, incomplete_results: incomplete };
    } else throw new Error(`Unexpected request: ${url}`);
    return { ok: true, status: 200, json: async () => payload };
  };
}

const now = new Date('2026-10-10T12:00:00Z');

test('public metrics exclude private repositories and forks', async () => {
  const data = await collectData('example', { fetchImpl: mockGitHub(), now });
  assert.equal(data.repositories, 1);
  assert.equal(data.stars, 3);
  assert.equal(data.forks, 1);
  assert.equal(data.commits, 12);
  assert.equal(data.pullRequests, 2);
});

test('stats card escapes the username and shows the four metrics', () => {
  const svg = renderStats({ username: '<x&y>', updated: '2026-10-10', repositories: 4, followers: 1, commits: 1234, pullRequests: 2 });
  assert.match(svg, /&lt;x&amp;y&gt;/);
  assert.doesNotMatch(svg, /<x&y>/);
  assert.match(svg, /1\.234/);
  assert.match(svg, /commits em 12 meses/);
  assert.match(svg, /@font-face/);
});

test('brand assets are self-contained SVGs', () => {
  for (const svg of [renderBanner(), renderBannerMobile(), renderNow(), renderNowMobile(), renderTools(), renderTools(content.tools, { mobile: true }), renderButton({ label: 'E-mail', icon: 'mail' })]) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.doesNotMatch(svg, /(?:href|src)="https?:/);
  }
  assert.match(renderBanner(), /prefers-reduced-motion/);
});

for (const [name, options] of [['incomplete search', { incomplete: true }], ['API failure', { failProfile: true }]]) {
  test(`${name} leaves the existing card unchanged`, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'profile-cards-'));
    try {
      await writeFile(join(directory, 'github-stats.svg'), 'previous stats');
      await assert.rejects(generateCards({ username: 'example', outputDirectory: directory, fetchImpl: mockGitHub(options), now }));
      assert.equal(await readFile(join(directory, 'github-stats.svg'), 'utf8'), 'previous stats');
      assert.equal((await readdir(directory)).length, 1);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
}

test('successful queries generate the stats card', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'profile-cards-'));
  try {
    await generateCards({ username: 'example', outputDirectory: directory, fetchImpl: mockGitHub(), now });
    assert.match(await readFile(join(directory, 'github-stats.svg'), 'utf8'), /viewBox="0 0 900 /);
    assert.match(await readFile(join(directory, 'github-stats-mobile.svg'), 'utf8'), /viewBox="0 0 330 /);
    assert.equal((await readdir(directory)).length, 2);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
