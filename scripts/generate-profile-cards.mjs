import { mkdir, writeFile, rename } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, theme, escapeXml, fontFaces, mobileWidth, wrapText } from './brand.mjs';

export { escapeXml };

const number = value => new Intl.NumberFormat('pt-BR').format(value);

export function renderStats(data, { mobile = false } = {}) {
  const metrics = [
    ['commits em 12 meses', data.commits],
    ['pull requests em 12 meses', data.pullRequests],
    ['repositórios públicos', data.repositories],
    ['seguidores', data.followers],
  ];
  // Four tiles in a row, or two by two on phones.
  const layout = mobile
    ? { width: mobileWidth, height: 264, columns: 2, stepX: 170, stepY: 120, tileWidth: 159, tileHeight: 109, padding: 16, valueY: 46, labelY: 71, labelChars: 16 }
    : { width: 900, height: 136, columns: 4, stepX: 228, stepY: 0, tileWidth: 215, tileHeight: 103, padding: 20, valueY: 54, labelY: 80, labelChars: 30 };
  const footer = mobile
    ? `API pública do GitHub · atualizado em ${data.updated}`
    : `API pública do GitHub · repositórios originais · atualizado em ${data.updated}`;
  const tiles = metrics.map(([label, value], index) => {
    const lines = wrapText(label, layout.labelChars).map((line, row) => `<text x="${layout.padding}" y="${layout.labelY + row * 18}" font-family="${theme.sans}" font-size="13" fill="${theme.textSecondary}">${escapeXml(line)}</text>`).join('\n    ');
    return `<g transform="translate(${(index % layout.columns) * layout.stepX} ${Math.floor(index / layout.columns) * layout.stepY})">
    <rect x=".5" y=".5" width="${layout.tileWidth}" height="${layout.tileHeight}" rx="12" fill="${theme.surface}" stroke="${theme.border}"/>
    <text x="${layout.padding}" y="${layout.valueY}" font-family="${theme.mono}" font-size="30" font-weight="700" fill="${theme.text}">${number(value)}</text>
    ${lines}
  </g>`;
  }).join('\n  ');
  const description = metrics.map(([label, value]) => `${label}: ${value}`).join('; ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}" role="img" aria-label="Atividade pública de @${escapeXml(data.username)}: ${escapeXml(description)}">
  <title>Atividade pública de @${escapeXml(data.username)}</title>
  <desc>${escapeXml(description)}</desc>
  <style>${fontFaces()}</style>
  ${tiles}
  <text x="${layout.width / 2}" y="${layout.height - 6}" text-anchor="middle" font-family="${theme.sans}" font-size="11" fill="${theme.textSecondary}">${escapeXml(footer)}</text>
</svg>
`;
}

function validateCount(value, name) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid ${name} returned by GitHub.`);
  return value;
}

export async function collectData(username, { fetchImpl = fetch, token = '', now = new Date() } = {}) {
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(username)) throw new Error('Invalid GitHub username.');
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': `${username}-profile-cards` };
  if (token) headers.Authorization = `Bearer ${token}`;
  async function request(endpoint) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const response = await fetchImpl(`https://api.github.com${endpoint}`, { headers, signal: AbortSignal.timeout(20000) });
      if (response.status >= 500 && attempt < 2) {
        await new Promise(done => setTimeout(done, (attempt + 1) * 1000));
        continue;
      }
      if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status} for ${endpoint.split('?')[0]}. Existing cards were kept.`);
      return response.json();
    }
  }
  const profile = await request(`/users/${username}`);
  const repos = [];
  for (let page = 1; ; page++) {
    const batch = await request(`/users/${username}/repos?type=owner&per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error('Invalid repository list returned by GitHub.');
    repos.push(...batch.filter(repo => repo.private === false && !repo.fork && repo.owner?.login?.toLowerCase() === username.toLowerCase()));
    if (batch.length < 100) break;
  }
  // Rolling 12 months, so the numbers do not reset every January.
  const since = new Date(now);
  since.setUTCFullYear(since.getUTCFullYear() - 1);
  const isoDay = date => date.toISOString().slice(0, 10);
  const dateRange = `${isoDay(since)}..${isoDay(now)}`;
  const [commits, pullRequests] = await Promise.all([
    request(`/search/commits?q=${encodeURIComponent(`author:${username} author-date:${dateRange} is:public`)}&per_page=1`),
    request(`/search/issues?q=${encodeURIComponent(`author:${username} type:pr created:${dateRange} is:public`)}&per_page=1`),
  ]);
  if (commits.incomplete_results !== false || pullRequests.incomplete_results !== false) {
    throw new Error('GitHub returned incomplete search results. Existing cards were kept.');
  }
  return {
    username, updated: isoDay(now), repositories: repos.length,
    followers: validateCount(profile.followers, 'follower count'),
    stars: repos.reduce((sum, repo) => sum + validateCount(repo.stargazers_count, 'star count'), 0),
    forks: repos.reduce((sum, repo) => sum + validateCount(repo.forks_count, 'fork count'), 0),
    commits: validateCount(commits.total_count, 'commit count'),
    pullRequests: validateCount(pullRequests.total_count, 'pull request count'),
  };
}

export async function generateCards({ username = 'devsousaleon', outputDirectory = join(root, 'assets'), ...options } = {}) {
  // Query and render everything before touching the existing card.
  const data = await collectData(username, options);
  const cards = [
    ['github-stats.svg', renderStats(data)],
    ['github-stats-mobile.svg', renderStats(data, { mobile: true })],
  ];
  await mkdir(outputDirectory, { recursive: true });
  for (const [name, svg] of cards) await writeFile(join(outputDirectory, `${name}.tmp`), svg, 'utf8');
  for (const [name] of cards) await rename(join(outputDirectory, `${name}.tmp`), join(outputDirectory, name));
  return data;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const data = await generateCards({ username: process.env.PROFILE_USERNAME || 'devsousaleon', token: process.env.GITHUB_TOKEN || '' });
    console.log(`Updated ${data.username}: ${data.repositories} public repositories.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
