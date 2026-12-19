#!/usr/bin/env node
// Rebuilds the animated "By the numbers" card in the profile README from live GitHub data.
//
// Counted automatically on every run:
//   - commits and pull requests opened in the last 12 months (GitHub contributionsCollection of @Ennyw)
//   - tests and checks in each project, read from the repo's source on GitHub
//   - the month in the header and a content hash for cache-busting the README image URLs
//
// Update PROJECTS or a test counter below if a project is renamed or changes how it declares tests.
// Run locally with:  GH_TOKEN=$(gh auth token) node scripts/build-impact.mjs
// The GitHub Action in .github/workflows/update-impact.yml runs this every 6 hours and commits changes.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
const README = join(ROOT, 'README.md');
const USER = 'Ennyw';

// Bump this to force fresh image URLs in the README (GitHub's raw CDN and browsers cache SVGs for ~5 minutes).
const ASSET_REV = 2;

const TOKEN = process.env.IMPACT_GH_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) {
  console.error('Set GITHUB_TOKEN (in Actions) or GH_TOKEN (locally) so the script can read GitHub metrics.');
  process.exit(1);
}

// The open-source projects counted as "shipped". Add a repo here when you ship another one.
const PROJECTS = [
  'Ennyw/kc-kitchen-check',
  'Ennyw/maitre',
  'Ennyw/Gigsy',
  'Ennyw/compact-lab-mcp',
  'Ennyw/aiken-budget-diff',
  'Ennyw/diskmind',
];

// How each project declares tests or checks. Each counter returns the number the project's CI would run.
const TEST_SOURCES = [
  { name: 'Maitre', repo: 'Ennyw/maitre', count: () => countPytest('Ennyw/maitre') },
  { name: 'DiskMind', repo: 'Ennyw/diskmind', count: () => countPytest('Ennyw/diskmind') },
  { name: 'compact-lab-mcp', repo: 'Ennyw/compact-lab-mcp', count: () => countNodeTest('Ennyw/compact-lab-mcp', /^test\/[^/]+\.test\.mjs$/) },
  { name: 'Gigsy', repo: 'Ennyw/Gigsy', count: countGigsy },
  { name: 'aiken-budget-diff', repo: 'Ennyw/aiken-budget-diff', count: () => countNodeTest('Ennyw/aiken-budget-diff', /^test\/[^/]+\.test\.mjs$/) },
  { name: 'KC', repo: 'Ennyw/kc-kitchen-check', count: countKc },
];

const W = 860;
const H = 336;

const FONT = "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'Cascadia Code', 'JetBrains Mono', Consolas, 'SFMono-Regular', Menlo, monospace";
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// Transparent background so the graphic sits directly on the GitHub page. The palette mirrors
// GitHub's own light and dark surfaces (white / #0d1117) with the profile's coral accent.
const THEMES = {
  light: {
    ink: '#1f2328',
    muted: '#59636e',
    faint: '#8b949e',
    line: '#d8dee4',
    accent: '#c96442',
    trackOpacity: 0.55,
  },
  dark: {
    ink: '#f0f6fc',
    muted: '#9198a1',
    faint: '#6e7681',
    line: '#30363d',
    accent: '#e0805f',
    trackOpacity: 0.7,
  },
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const num = (n) => Number(n.toFixed(2));
const attr = (name, value) => (value === undefined || value === null || value === false ? '' : ` ${name}="${value}"`);

async function fetchWithRetry(url, options = {}, attempts = 4) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const response = await fetch(url, options);
      if (response.ok) return response;
      const body = await response.text().catch(() => '');
      lastError = new Error(`HTTP ${response.status} for ${url}: ${body.slice(0, 200)}`);
      if (response.status >= 400 && response.status < 500 && response.status !== 403 && response.status !== 429) break;
    } catch (error) {
      lastError = error;
    }
    await sleep(500 * (attempt + 1));
  }
  throw lastError;
}

const apiHeaders = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: 'application/vnd.github+json',
  'User-Agent': 'ennyw-impact-card',
};

async function repoTree(repo) {
  const info = await (await fetchWithRetry(`https://api.github.com/repos/${repo}`, { headers: apiHeaders })).json();
  const tree = await (await fetchWithRetry(
    `https://api.github.com/repos/${repo}/git/trees/${encodeURIComponent(info.default_branch)}?recursive=1`,
    { headers: apiHeaders },
  )).json();
  if (!Array.isArray(tree.tree)) throw new Error(`Could not list files in ${repo}`);
  return {
    branch: info.default_branch,
    files: tree.tree.filter((entry) => entry.type === 'blob').map((entry) => entry.path),
  };
}

async function rawFile(repo, ref, path) {
  const cleanPath = path.split('/').map(encodeURIComponent).join('/');
  const response = await fetchWithRetry(`https://raw.githubusercontent.com/${repo}/${encodeURIComponent(ref)}/${cleanPath}`);
  return response.text();
}

// ---- test counters ---------------------------------------------------------

// Counts `def test_` in tests/test_*.py, for Python repos run with unittest or pytest.
async function countPytest(repo) {
  const { branch, files } = await repoTree(repo);
  const testFiles = files.filter((path) => /^tests\/test_[^/]+\.py$/.test(path));
  let total = 0;
  for (const file of testFiles) {
    const source = await rawFile(repo, branch, file);
    total += (source.match(/^\s*def test_/gm) || []).length;
  }
  return total;
}

// Counts `test('...')` calls in repos that run `node --test` over test/*.test.mjs files.
async function countNodeTest(repo, pattern) {
  const { branch, files } = await repoTree(repo);
  const testFiles = files.filter((path) => pattern.test(path));
  let total = 0;
  for (const file of testFiles) {
    const source = await rawFile(repo, branch, file);
    total += (source.match(/\btest\s*\(\s*['"\x60]/g) || []).length;
  }
  return total;
}

async function countGigsy() {
  const repo = 'Ennyw/Gigsy';
  const { branch } = await repoTree(repo);
  const contract = await rawFile(repo, branch, 'bounty/bounty/validators/escrow.ak');
  const contractTests = (contract.match(/^\s*test\s+[A-Za-z_]\w*\s*\(/gm) || []).length;
  const emulator = await rawFile(repo, branch, 'scripts/test-escrow.mjs');
  let emulatorChecks = (emulator.match(/^\s*(?:await\s+)?(?:ok|rejects)\(/gm) || []).length;
  // The network loop runs the same check once per network; count each pass.
  const loop = emulator.match(/for\s*\(\s*const\s+net\s+of\s*\[([^\]]+)\]/);
  if (loop) emulatorChecks += loop[1].split(',').map((part) => part.trim()).filter(Boolean).length - 1;
  return contractTests + emulatorChecks;
}

async function countKc() {
  const repo = 'Ennyw/kc-kitchen-check';
  const { branch } = await repoTree(repo);
  const source = await rawFile(repo, branch, 'tests/test.html');
  const start = source.indexOf('const tests = [');
  const end = source.indexOf('\n];', start);
  if (start === -1 || end === -1) throw new Error('KC tests array not found in tests/test.html');
  const block = source.slice(start, end);
  return (block.match(/^\s{2}\[\s*['"\x60]/gm) || []).length;
}

// ---- live metrics ----------------------------------------------------------

async function readContributions(now) {
  const from = new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  const query = `query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
      }
    }
  }`;
  const response = await fetchWithRetry('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...apiHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login: USER, from: from.toISOString(), to: now.toISOString() } }),
  });
  const payload = await response.json();
  if (payload.errors?.length) throw new Error(`GitHub GraphQL error: ${JSON.stringify(payload.errors)}`);
  const collection = payload.data?.user?.contributionsCollection;
  if (!collection) throw new Error(`No contributions collection returned for ${USER}`);
  return {
    commits: collection.totalCommitContributions,
    pullRequests: collection.totalPullRequestContributions,
  };
}

async function collectStats() {
  const now = new Date();
  const [contributions, ...testCounts] = await Promise.all([
    readContributions(now),
    ...TEST_SOURCES.map(async (source) => {
      const value = await source.count();
      if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`No tests counted for ${source.name}; check the counter in scripts/build-impact.mjs.`);
      }
      return { name: source.name, value };
    }),
  ]);

  const tests = testCounts.sort((a, b) => b.value - a.value);
  const totalTests = tests.reduce((sum, item) => sum + item.value, 0);
  const label = `${MONTHS[now.getUTCMonth()]} ${now.getUTCFullYear()}`;

  return {
    updatedLabel: label,
    kicker: `OPEN SOURCE \u00b7 ${label}`,
    pill: `${PROJECTS.length} PROJECT${PROJECTS.length === 1 ? '' : 'S'}`,
    title: 'Built to be useful. Tested to be trusted.',
    subtitle: 'Tools for Cardano, Midnight, kitchens, reviews and files \u2014 and the numbers behind them.',
    counters: [
      { value: String(contributions.commits), label: 'commits', note: 'last 12 months' },
      { value: String(contributions.pullRequests), label: 'pull requests', note: 'opened last 12 months' },
      { value: String(PROJECTS.length), label: 'projects shipped', note: 'open source' },
      { value: String(totalTests), label: 'automated tests & checks', note: 'across those projects' },
    ],
    tests,
    testTotal: totalTests,
    commits: contributions.commits,
    pullRequests: contributions.pullRequests,
  };
}

// ---- SVG rendering ---------------------------------------------------------

function text(content, x, y, opts = {}) {
  const {
    size = 13,
    weight = 500,
    fill,
    family = FONT,
    anchor = 'start',
    spacing,
    opacity,
    cls,
    style,
  } = opts;
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}"${attr('text-anchor', anchor)}${attr('letter-spacing', spacing)}${attr('opacity', opacity)}${attr('class', cls)}${attr('style', style)}>${esc(content)}</text>`;
}

function rect(x, y, width, height, opts = {}) {
  const { rx = 0, fill = 'none', stroke, strokeWidth, strokeOpacity, fillOpacity, cls } = opts;
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}"${attr('rx', rx)} fill="${fill}"${attr('stroke', stroke)}${attr('stroke-width', strokeWidth)}${attr('stroke-opacity', strokeOpacity)}${attr('fill-opacity', fillOpacity)}${attr('class', cls)}/>`;
}

const COUNTER_LAYOUT = [
  { x: 0, labelY: 134, baseY: 182, noteY: 201 },
  { x: 248, labelY: 134, baseY: 182, noteY: 201 },
  { x: 0, labelY: 242, baseY: 290, noteY: 309 },
  { x: 248, labelY: 242, baseY: 290, noteY: 309 },
];
const ROW_H = 48;
const DIGIT_W = 29;
const VALUE_SIZE = 46;

function counterCard(stats, index, theme) {
  const { x, labelY, baseY, noteY } = COUNTER_LAYOUT[index];
  const chars = [...stats.value];
  const delay = [0.1, 0.28, 0.46, 0.64][index];
  let col = 0;
  let out = '';

  out += text(stats.label.toUpperCase(), x, labelY, {
    size: 10,
    weight: 700,
    family: MONO,
    fill: theme.muted,
    spacing: 1.25,
  });

  for (const ch of chars) {
    if (ch === '+') {
      const cx = x + col * DIGIT_W + DIGIT_W / 2;
      out += text('+', cx, baseY, {
        size: VALUE_SIZE,
        weight: 700,
        family: MONO,
        fill: theme.accent,
        anchor: 'middle',
        cls: 'plus',
        style: `animation-delay:${num(delay + 0.28)}s`,
      });
      col++;
      continue;
    }
    if (!/\d/.test(ch)) throw new Error(`Unsupported counter character "${ch}" in "${stats.value}"`);
    const digit = Number(ch);
    const colX = x + col * DIGIT_W;
    const cx = colX + DIGIT_W / 2;
    const clipId = `clip-${index}-${col}`;
    const colDelay = delay + col * 0.06;
    out += `<clipPath id="${clipId}">${rect(colX - 1, baseY - 38, DIGIT_W + 2, 46, {})}</clipPath>`;
    out += `<g clip-path="url(#${clipId})">`;
    out += `<g class="roll r${digit}" style="transform:translateY(-${digit * ROW_H}px);animation-delay:${num(colDelay)}s">`;
    for (let n = 0; n <= 9; n++) {
      out += text(String(n), cx, baseY + n * ROW_H, {
        size: VALUE_SIZE,
        weight: 700,
        family: MONO,
        fill: theme.ink,
        anchor: 'middle',
      });
    }
    out += '</g></g>';
    col++;
  }

  out += text(stats.note, x, noteY, { size: 12, weight: 500, fill: theme.muted });
  return out;
}

function chartPanel(stats, theme) {
  const left = 516;
  const right = 860;
  const rows = stats.tests;
  const total = stats.testTotal;
  const max = Math.max(...rows.map((row) => row.value));
  const barX = 650;
  const barW = 146;
  const firstRow = 163;
  const rowGap = rows.length > 5 ? 22 : 27;   // tighter rows once there are more projects, so the note still fits
  let out = '';

  out += text(`TESTS & CHECKS \u00b7 ${total}`, left, 134, {
    size: 10,
    weight: 700,
    family: MONO,
    fill: theme.muted,
    spacing: 1.25,
  });

  rows.forEach((row, i) => {
    const baseY = firstRow + i * rowGap;
    const barH = 8;
    const barY = baseY - barH;
    const width = Math.max(4, num((row.value / max) * barW));
    const delay = num(0.34 + i * 0.11);
    out += text(row.name, left, baseY, {
      size: 10.5,
      weight: 600,
      family: MONO,
      fill: theme.ink,
    });
    out += rect(barX, barY, barW, barH, { rx: 4, fill: theme.line, fillOpacity: theme.trackOpacity });
    out += `<rect x="${barX}" y="${barY}" width="${width}" height="${barH}" rx="4" fill="${theme.accent}" class="bar" style="animation-delay:${delay}s"/>`;
    out += text(String(row.value), right, baseY, {
      size: 11.5,
      weight: 700,
      family: MONO,
      fill: theme.accent,
      anchor: 'end',
      cls: 'appear',
      style: `animation-delay:${num(delay + 0.65)}s`,
    });
  });

  const lastRow = firstRow + (rows.length - 1) * rowGap;
  const dividerY = lastRow + 20;
  out += `<line x1="${left}" y1="${dividerY}" x2="${right}" y2="${dividerY}" stroke="${theme.line}" stroke-width="1" opacity="0.85"/>`;
  out += text('Unit, contract, emulator, browser and safety checks.', left, dividerY + 20, {
    size: 11,
    weight: 500,
    fill: theme.muted,
  });
  return out;
}

function keyframes() {
  let css = '@keyframes r0{from{transform:translateY(0)}to{transform:translateY(0)}}\n';
  for (let d = 1; d <= 9; d++) {
    css += `@keyframes r${d}{from{transform:translateY(0)}to{transform:translateY(-${d * ROW_H}px)}}\n`;
  }
  return css;
}

function describe(stats) {
  const testList = stats.tests.map((row) => `${row.name} ${row.value}`).join(', ');
  return `Open-source shipping log updated ${stats.updatedLabel}. ${stats.title} ` +
    `In the last 12 months: ${stats.commits} commits, ${stats.pullRequests} pull requests opened, ` +
    `${PROJECTS.length} projects shipped, and ${stats.testTotal} automated tests and checks across those projects. ` +
    `Tests and checks by project (${stats.testTotal} total): ${testList} (unit, contract, emulator and browser checks).`;
}

function buildSvg(stats, themeName) {
  const theme = THEMES[themeName];
  const description = describe(stats);

  const defs = `<defs><style>
text{font-kerning:normal}
.roll{animation:roll 1.35s cubic-bezier(.16,1,.3,1) both}
${Array.from({ length: 10 }, (_, d) => `.roll.r${d}{animation-name:r${d}}`).join('\n')}
.plus{animation:plusIn .45s ease-out both}
.appear{animation:appear .5s ease-out both}
.bar{transform-box:fill-box;transform-origin:left center;animation:barGrow 1.05s cubic-bezier(.16,1,.3,1) both}
@keyframes plusIn{from{opacity:0}to{opacity:1}}
@keyframes appear{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
@keyframes barGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
${keyframes()}
@media (prefers-reduced-motion: reduce){
  .roll,.plus,.appear,.bar{animation:none!important}
}
</style></defs>`;

  let body = '';
  // Header
  body += `<circle cx="3.5" cy="16.5" r="3.5" fill="${theme.accent}"/>`;
  body += text(stats.kicker, 16, 20, {
    size: 10.5,
    weight: 700,
    family: MONO,
    fill: theme.accent,
    spacing: 1.6,
  });
  body += text(stats.pill, W, 20, {
    size: 10,
    weight: 600,
    family: MONO,
    fill: theme.muted,
    anchor: 'end',
    spacing: 1.25,
  });
  body += text(stats.title, 0, 62, { size: 29, weight: 700, fill: theme.ink, spacing: -0.6 });
  body += text(stats.subtitle, 0, 86, { size: 13.8, weight: 500, fill: theme.muted });

  // Hairline dividers do the work of boxes: editorial grid, no card around it.
  body += `<line x1="0" y1="106" x2="${W}" y2="106" stroke="${theme.line}" stroke-width="1"/>`;
  body += `<line x1="492.5" y1="126" x2="492.5" y2="318" stroke="${theme.line}" stroke-width="1" opacity="0.85"/>`;
  body += `<line x1="0" y1="221" x2="476" y2="221" stroke="${theme.line}" stroke-width="1" opacity="0.85"/>`;

  // Counters + tests chart
  stats.counters.forEach((counter, i) => { body += counterCard(counter, i, theme); });
  body += chartPanel(stats, theme);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="impact-title impact-desc">
<title id="impact-title">${esc(stats.title)}</title>
<desc id="impact-desc">${esc(description)}</desc>
${defs}
${body}
</svg>
`;
}

// ---- README block ----------------------------------------------------------

const START_MARK = '<!-- impact-card:start -->';
const END_MARK = '<!-- impact-card:end -->';

function readmeBlock(stats, hash) {
  const base = `https://raw.githubusercontent.com/${USER}/${USER}/main/assets`;
  return `${START_MARK}
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${base}/impact-dark.svg?v=${hash}">
    <source media="(prefers-color-scheme: light)" srcset="${base}/impact-light.svg?v=${hash}">
    <img alt="${escAttr(describe(stats))}" src="${base}/impact-light.svg?v=${hash}" width="860">
  </picture>
</p>
${END_MARK}`;
}

// ---- main ------------------------------------------------------------------

const stats = await collectStats();
const lightSvg = buildSvg(stats, 'light');
const darkSvg = buildSvg(stats, 'dark');
const hash = createHash('sha256').update(`rev-${ASSET_REV}\n`).update(lightSvg).update(darkSvg).digest('hex').slice(0, 10);

mkdirSync(ASSETS, { recursive: true });
writeFileSync(join(ASSETS, 'impact-light.svg'), lightSvg, 'utf8');
writeFileSync(join(ASSETS, 'impact-dark.svg'), darkSvg, 'utf8');

const readme = readFileSync(README, 'utf8');
const start = readme.indexOf(START_MARK);
const end = readme.indexOf(END_MARK, start);
if (start === -1 || end === -1) {
  throw new Error(`README.md must contain ${START_MARK} ... ${END_MARK} around the card.`);
}
const nextReadme = readme.slice(0, start) + readmeBlock(stats, hash) + readme.slice(end + END_MARK.length);
if (nextReadme !== readme) writeFileSync(README, nextReadme, 'utf8');

console.log(
  `Impact card: ${stats.commits} commits, ${stats.pullRequests} pull requests (last 12 months), ` +
  `${PROJECTS.length} projects, ${stats.testTotal} tests/checks ` +
  `(${stats.tests.map((row) => `${row.name} ${row.value}`).join(', ')}); updated ${stats.updatedLabel}; v=${hash}; ` +
  `README ${nextReadme === readme ? 'unchanged' : 'updated'}.`,
);
