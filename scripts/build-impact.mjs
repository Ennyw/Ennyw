#!/usr/bin/env node
// Draws the rooftops card in the profile README from live GitHub data: one building per day for the last
// 28 days, as tall as that day was busy. The {e} avatar hops along them, switching the lights on and
// collecting a star wherever something was released.
//
// Read on every run:
//   - contributions per day and pull requests opened in the last 12 months (GitHub contributionsCollection of @Ennyw)
//   - releases of each project
//   - tests and checks in each project, counted from the repo's source
//
// Update PROJECTS or a test counter below if a project is renamed or changes how it declares tests.
// Run locally with:  GH_TOKEN=$(gh auth token) node scripts/build-impact.mjs
// Or redraw from saved numbers, with no token:  IMPACT_DATA=numbers.json node scripts/build-impact.mjs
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
const ASSET_REV = 3;

const TOKEN = process.env.IMPACT_GH_TOKEN || process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN && !process.env.IMPACT_DATA) {
  console.error('Set GITHUB_TOKEN (in Actions) or GH_TOKEN (locally) so the script can read GitHub metrics.');
  process.exit(1);
}

// The projects whose releases earn a star, with their colours from the centrepiece: [light, dark].
const PROJECTS = [
  { repo: 'Ennyw/diskmind', name: 'DiskMind', colour: ['#2563d9', '#6ea8ff'] },
  { repo: 'Ennyw/kc-kitchen-check', name: 'KC', colour: ['#0d8f7c', '#3fd0b8'] },
  { repo: 'Ennyw/maitre', name: 'Maitre', colour: ['#b57a08', '#f5bd45'] },
  { repo: 'Ennyw/Gigsy', name: 'Gigsy', colour: ['#1f8a4c', '#56d68a'] },
  { repo: 'Ennyw/compact-lab-mcp', name: 'Compact Lab', colour: ['#7340d6', '#b08cff'] },
  { repo: 'Ennyw/aiken-budget-diff', name: 'aiken-budget-diff', colour: ['#c2417c', '#f58ab8'] },
  { repo: 'Ennyw/lovelacelm', name: 'LovelaceLM', colour: ['#1d4ed8', '#7c9dff'] },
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

const DAYS = 28;
const W = 860;
const H = 400;
const FONT = "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Transparent background, so it sits straight on the GitHub page: daytime in light mode, night in dark mode.
const THEMES = {
  light: { i: 0, ink: '#1f2328', muted: '#59636e', wall: '#dfe4ea', side: '#c6cdd5', pane: '#f6f8fa', lit: '#fff3c4', accent: '#c96442', star: '#e0a100' },
  dark: { i: 1, ink: '#f0f6fc', muted: '#9198a1', wall: '#262c36', side: '#1b2028', pane: '#39414d', lit: '#fff0b3', accent: '#e0805f', star: '#ffd257' },
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const num = (n) => Number(n.toFixed(2));
async function fetchWithRetry(url, options = {}, attempts = 7) {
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
    if (attempt < attempts - 1) await sleep(1000 * 2 ** attempt);   // about a minute in all, to ride out a GitHub wobble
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
        totalPullRequestContributions
        contributionCalendar { weeks { contributionDays { date contributionCount } } }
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
    pullRequests: collection.totalPullRequestContributions,
    days: collection.contributionCalendar.weeks
      .flatMap((week) => week.contributionDays)
      .map((day) => ({ date: day.date, count: day.contributionCount }))
      .slice(-DAYS),
  };
}

async function readReleases() {
  const lists = await Promise.all(PROJECTS.map(async ({ repo, name }) => {
    const url = `https://api.github.com/repos/${repo}/releases?per_page=100`;
    const releases = await (await fetchWithRetry(url, { headers: apiHeaders })).json();
    return releases
      .filter((release) => !release.draft && release.published_at)
      .map((release) => ({ name, tag: release.tag_name.replace(/^v(?=\d)/, ''), at: release.published_at }));
  }));
  return lists.flat().sort((a, b) => a.at.localeCompare(b.at));
}

async function collectStats() {
  if (process.env.IMPACT_DATA) return JSON.parse(readFileSync(process.env.IMPACT_DATA, 'utf8'));
  const [contributions, releases, ...testCounts] = await Promise.all([
    readContributions(new Date()),
    readReleases(),
    ...TEST_SOURCES.map(async (source) => {
      const value = await source.count();
      if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`No tests counted for ${source.name}; check the counter in scripts/build-impact.mjs.`);
      }
      return value;
    }),
  ]);
  const first = contributions.days[0].date;
  return {
    ...contributions,
    releases: releases.filter((release) => release.at.slice(0, 10) >= first),
    tests: testCounts.reduce((sum, value) => sum + value, 0),
  };
}

// ---- drawing ---------------------------------------------------------------

const HOP = 0.55;        // seconds per day
const REST = 4;          // seconds spent on the last roof before starting again
const GROUND = 344;
const TALLEST = 190;
const STEP = W / DAYS;
const WIDE = 23;
const DEEP = 5;

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const niceDate = (iso) => `${Number(iso.slice(8, 10))} ${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const total = (stats) => stats.days.reduce((sum, day) => sum + day.count, 0);

function text(content, x, y, size, fill, { weight = 500, anchor = 'start', extra = '' } = {}) {
  return `<text x="${num(x)}" y="${num(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${extra}>${esc(content)}</text>`;
}

const STAR = Array.from({ length: 10 }, (_, k) => {
  const r = k % 2 ? 4 : 9, a = (k * Math.PI) / 5 - Math.PI / 2;
  return `${num(r * Math.cos(a))},${num(r * Math.sin(a))}`;
}).join(' ');

function describe(stats) {
  const best = stats.days.reduce((a, b) => (b.count > a.count ? b : a));
  const last = stats.releases.at(-1);
  return `A row of rooftops, one for each of the last ${stats.days.length} days, as tall as the day was busy. ` +
    `${plural(total(stats), 'contribution')}, busiest on ${niceDate(best.date)} with ${best.count}. ` +
    `${plural(stats.releases.length, 'release')}${last ? `, the latest being ${last.name} ${last.tag} on ${niceDate(last.at)}` : ''}. ` +
    `${plural(stats.pullRequests, 'pull request')} in a year and ${stats.tests} automated tests.`;
}

function buildSvg(stats, themeName) {
  const t = THEMES[themeName];
  const n = stats.days.length;
  const loop = n * HOP + REST;
  const pc = (seconds) => `${num((seconds / loop) * 100)}%`;
  const most = Math.max(1, ...stats.days.map((day) => day.count));

  const days = stats.days.map((day, i) => {
    const out = stats.releases.filter((release) => release.at.slice(0, 10) === day.date);
    const names = [...new Set(out.map((release) => release.name))];
    const newest = out.at(-1);
    return {
      ...day,
      i,
      at: i * HOP,
      x: i * STEP + 1,
      top: GROUND - (day.count ? 22 + (TALLEST - 22) * Math.sqrt(day.count / most) : 5),
      colour: newest ? PROJECTS.find((project) => project.name === newest.name).colour[t.i] : t.accent,
      release: newest && `${newest.name} ${newest.tag}${names.length > 1 ? ` and ${names.length - 1} more` : ''}`,
    };
  });

  let css = '';
  let city = '';

  // Buildings, dark until the avatar lands on them.
  for (const d of days) {
    const h = GROUND - d.top, x = d.x, r = x + WIDE;
    const shape = (front, side) =>
      `<path d="M${num(x)} ${num(d.top)}h${WIDE}v${num(h)}h-${WIDE}z" fill="${front}"/>` +
      `<path d="M${num(x)} ${num(d.top)}l${DEEP}-${DEEP}h${WIDE}l-${DEEP} ${DEEP}zM${num(r)} ${num(d.top)}l${DEEP}-${DEEP}v${num(h)}l-${DEEP} ${DEEP}z" fill="${side}"/>`;
    let panes = '';
    for (let y = d.top + 8, row = 0; y + 8 < GROUND - 3; y += 14, row++) {
      for (let c = 0; c < 2; c++) if ((d.i * 7 + row * 5 + c * 3) % 6) panes += `M${num(x + 4.5 + c * 8.5)} ${num(y)}h5.5v7h-5.5z`;
    }
    const windows = (fill) => (panes ? `<path d="${panes}" fill="${fill}"/>` : '');
    city += shape(t.wall, t.side) + windows(t.pane);
    if (!d.count) continue;
    const on = pc(d.at + 0.02), off = pc(d.at);
    css += `@keyframes l${d.i}{0%,${off}{opacity:0}${on},98%{opacity:1}100%{opacity:0}}`;
    city += `<g class="a" style="animation-name:l${d.i}">${shape(d.colour, d.colour)}` +
      `<path d="M${num(r)} ${num(d.top)}l${DEEP}-${DEEP}v${num(h)}l-${DEEP} ${DEEP}z" fill="#000" opacity=".28"/>` +
      `<path d="M${num(x)} ${num(d.top)}l${DEEP}-${DEEP}h${WIDE}l-${DEEP} ${DEEP}z" fill="#fff" opacity=".35"/>${windows(t.lit)}</g>`;
  }

  // Stars to collect, and the day's score popping up on landing.
  for (const d of days) {
    const cx = num(d.x + WIDE / 2 + 2);
    if (d.release) {
      css += `@keyframes s${d.i}{0%,${pc(Math.max(0, d.at - 0.12))}{opacity:1;transform:none}${pc(d.at + 0.1)},98%{opacity:0;transform:translateY(-16px) scale(1.7)}100%{opacity:1;transform:none}}`;
      city += `<g transform="translate(${cx} ${num(d.top - 18)})"><polygon class="a got" style="animation-name:s${d.i}" points="${STAR}" fill="${t.star}"/></g>`;
    }
    if (d.count) {
      const last = d.i === n - 1, end = last ? loop * 0.97 : d.at + HOP;
      css += `@keyframes p${d.i}{0%,${pc(d.at)}{opacity:0;transform:translateY(12px)}${pc(d.at + 0.1)},${pc(end - 0.12)}{opacity:1;transform:none}${pc(end)},100%{opacity:0;transform:translateY(-8px)}}`;
      city += text(`+${d.count}`, Math.min(cx, W - 26), d.top - 46, 19, t.ink, { weight: 700, anchor: 'middle', extra: ` class="a${last ? '' : ' off'}" style="animation-name:p${d.i}"` });
    }
  }

  // The avatar: sideways in one group, up and down in another, squash and stretch in a third.
  const spot = (d) => [num(d.x + WIDE / 2 + 2), num(d.top - 17)];
  let across = '', up = '', squash = '';
  days.forEach((d, i) => {
    const [x, y] = spot(d), leave = d.at + HOP * 0.3;
    across += `${pc(d.at)}{transform:translateX(${x}px)}`;
    up += `${pc(d.at)}{transform:translateY(${y}px)}`;
    squash += `${pc(d.at)}{transform:scale(1.22,.76)}${pc(d.at + HOP * 0.2)}{transform:none}`;
    if (i === n - 1) return;
    const next = spot(days[i + 1]);
    across += `${pc(leave)}{transform:translateX(${x}px)}`;
    up += `${pc(leave)}{transform:translateY(${y}px);animation-timing-function:cubic-bezier(.2,.7,.5,1)}` +
      `${pc((leave + d.at + HOP) / 2)}{transform:translateY(${num(Math.min(y, next[1]) - 24)}px);animation-timing-function:cubic-bezier(.5,0,.8,.4)}`;
    squash += `${pc(leave + 0.05)}{transform:scale(.88,1.14)}${pc(d.at + HOP - 0.02)}{transform:none}`;
  });
  const [endX, endY] = spot(days[n - 1]);
  const arrive = days[n - 1].at;
  css += `@keyframes x{${across}100%{transform:translateX(${endX}px)}}@keyframes y{${up}` +
    [0.9, 1.7, 2.5].map((k) => `${pc(arrive + k)}{transform:translateY(${endY}px);animation-timing-function:ease-out}${pc(arrive + k + 0.2)}{transform:translateY(${num(endY - 16)}px);animation-timing-function:ease-in}${pc(arrive + k + 0.4)}{transform:translateY(${endY}px)}`).join('') +
    `100%{transform:translateY(${endY}px)}}@keyframes q{${squash}100%{transform:none}}` +
    `@keyframes f{0%{opacity:0}1%,98%{opacity:1}100%{opacity:0}}`;
  const avatar = `<g class="a" style="animation-name:f"><g class="a" style="animation-name:x;transform:translateX(${endX}px)"><g class="a" style="animation-name:y;transform:translateY(${endY}px)">` +
    `<g class="a feet" style="animation-name:q"><circle r="16" fill="${t.accent}" stroke="#fff" stroke-width="2"/>` +
    `<text y="5" font-size="14" font-weight="700" fill="#fff" text-anchor="middle" font-family="Consolas,Menlo,monospace">{e}</text></g></g></g></g>`;

  // Scoreboard: strips of text that step on by one line per day.
  const LINE = 80;
  let sum = 0, score = '', news = '', steps = '';
  days.forEach((d, i) => {
    sum += d.count;
    score += text(String(sum), 0, 50 + i * LINE, 56, t.ink, { weight: 800, extra: ' letter-spacing="-1.5"' });
    news += text(niceDate(d.date), W, 30 + i * LINE, 26, t.ink, { weight: 700, anchor: 'end' }) +
      text(d.release ? `\u2605 ${d.release}` : d.count ? 'Building' : 'Day off', W, 56 + i * LINE, 19, d.release ? d.colour : t.muted, { weight: d.release ? 700 : 500, anchor: 'end' });
    steps += `${pc(d.at)}{transform:translateY(${-i * LINE}px)}`;
  });
  const end = -(n - 1) * LINE;
  css += `@keyframes b{${steps}100%{transform:translateY(${end}px)}}`;
  const strip = (inner) => `<g class="a step" style="animation-name:b;transform:translateY(${end}px)">${inner}</g>`;
  const board = `<clipPath id="c"><path d="M0 0h${W}v66h-${W}z"/></clipPath><g clip-path="url(#c)">${strip(score + news)}</g>` +
    text(`contributions in ${n} days`, 0, 88, 19, t.muted);

  // Weather: sun and clouds by day, moon and stars by night.
  let sky = '';
  if (themeName === 'dark') {
    for (let k = 0; k < 34; k++) {
      const x = (k * 263 + 41) % W, y = 100 + ((k * 97) % 130);
      sky += `<circle class="tw" style="animation-delay:-${num((k * 0.7) % 4)}s" cx="${x}" cy="${y}" r="${k % 4 ? 1.1 : 1.7}" fill="#c9d1d9"/>`;
    }
    sky += `<path d="M446 22a22 22 0 1 0 20 32a18 18 0 0 1-20-32z" fill="#ffe9a8"/>`;
  } else {
    sky += `<circle cx="446" cy="42" r="21" fill="#ffc94d"/>`;
    [[120, 128, 1, 46], [330, 112, 0.75, 60]].forEach(([x, y, s, time]) => {
      sky += `<g class="cloud" style="animation-duration:${time}s"><path transform="translate(${x} ${y}) scale(${s})" d="M0 26a13 13 0 0 1 4-25.5a20 20 0 0 1 37-5a16 16 0 0 1 27 9a11 11 0 0 1 0 21.5z" fill="#e6ebf1"/></g>`;
    });
  }

  const footer = [plural(stats.releases.length, 'release'), `${plural(stats.pullRequests, 'pull request')} in a year`, `${stats.tests} automated tests`].join('  \u00b7  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${FONT}" role="img" aria-labelledby="impact-desc">
<desc id="impact-desc">${esc(describe(stats))}</desc>
<style>
.a{animation:${num(loop)}s linear infinite}
.step{animation-timing-function:step-end}
.got{opacity:0}.off{opacity:0}
.feet{transform-origin:0 16px}
.tw{animation:tw 4s ease-in-out infinite}
.cloud{animation:cloud 50s ease-in-out infinite alternate}
@keyframes tw{50%{opacity:.2}}
@keyframes cloud{to{transform:translateX(300px)}}
${css}
@media (prefers-reduced-motion:reduce){.a,.tw,.cloud{animation:none!important}}
</style>
${sky}
${board}
<path d="M0 ${GROUND + 0.5}h${W}" stroke="${t.side}" stroke-width="2"/>
${city}
${avatar}
${text(footer, W / 2, H - 16, 19, t.muted, { anchor: 'middle' })}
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

console.log(`Rooftops: ${describe(stats)} v=${hash}; README ${nextReadme === readme ? 'unchanged' : 'updated'}.`);
