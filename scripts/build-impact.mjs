#!/usr/bin/env node
// Builds assets/impact-light.svg and assets/impact-dark.svg for the profile README.
// Snapshot taken 2026-12-18 from GitHub's contributionsCollection (2026) and CI:
//   - 162 commits, 37 pull requests, 218 contributions (217 in December, 1 in July)
//   - 5 projects shipped since Dec 3: KC, Maitre, Gigsy, compact-lab-mcp, aiken-budget-diff
//   - 350+ automated tests & checks: compact-lab-mcp 67, Maitre 214, Gigsy 14 + 28,
//     KC 35 browser tests = 358
// Update STATS below and run `node scripts/build-impact.mjs` when refreshing the numbers.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');

const W = 860;
const H = 356;

const FONT = "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'Cascadia Code', 'JetBrains Mono', Consolas, 'SFMono-Regular', Menlo, monospace";

const STATS = {
  year: 2026,
  since: 'Dec 3',
  title: 'A quiet year. Then December happened.',
  subtitle: 'Back at it since December 3, 2026 — here\u2019s what came out.',
  counters: [
    { value: '162', label: 'commits', note: 'in 2026' },
    { value: '37', label: 'pull requests', note: 'opened in 2026' },
    { value: '5', label: 'projects shipped', note: 'since Dec 3' },
    { value: '350+', label: 'automated tests & checks', note: 'across those projects' },
  ],
  months: {
    labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    values: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 217],
  },
};

const THEMES = {
  light: {
    bg: '#f7f4ee',
    panel: '#fffdf9',
    border: '#e5dfd3',
    ink: '#1a1918',
    muted: '#68625a',
    faint: '#958c7f',
    line: '#d8d1c4',
    accent: '#c96442',
  },
  dark: {
    bg: '#171512',
    panel: '#201d19',
    border: '#37322c',
    ink: '#f3eee4',
    muted: '#b0a798',
    faint: '#7f776c',
    line: '#3d3730',
    accent: '#e07a54',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const num = (n) => Number(n.toFixed(2));
const attr = (name, value) => (value === undefined || value === null || value === false ? '' : ` ${name}="${value}"`);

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

const COUNT_TOP = [122, 122, 230, 230];
const COUNT_X = [28, 284, 28, 284];
const CARD_W = 244;
const CARD_H = 96;
const ROW_H = 42;
const DIGIT_W = 25;
const VALUE_SIZE = 40;
const VALUE_BASE = 48;

function counterCard(stats, index, theme) {
  const x = COUNT_X[index] + 0.5;
  const y = COUNT_TOP[index] + 0.5;
  const startX = x + 18;
  const baseline = y + VALUE_BASE;
  const chars = [...stats.value];
  const delay = [0.12, 0.34, 0.56, 0.78][index];
  let col = 0;
  let out = rect(x, y, CARD_W, CARD_H, { rx: 13, fill: theme.panel, stroke: theme.border, strokeWidth: 1 });

  for (const ch of chars) {
    if (ch === '+') {
      const cx = startX + col * DIGIT_W + DIGIT_W / 2;
      out += text('+', cx, baseline, {
        size: VALUE_SIZE,
        weight: 700,
        family: MONO,
        fill: theme.accent,
        anchor: 'middle',
        cls: 'plus',
        style: `animation-delay:${num(delay + 0.32)}s`,
      });
      col++;
      continue;
    }
    const digit = Number(ch);
    const colX = startX + col * DIGIT_W;
    const cx = colX + DIGIT_W / 2;
    const clipId = `clip-${index}-${col}`;
    const colDelay = delay + col * 0.065;
    out += `<clipPath id="${clipId}">${rect(colX - 1, y + 10, DIGIT_W + 2, 46, {})}</clipPath>`;
    out += `<g clip-path="url(#${clipId})">`;
    out += `<g class="roll r${digit}" style="transform:translateY(-${digit * ROW_H}px);animation-delay:${num(colDelay)}s">`;
    for (let n = 0; n <= 9; n++) {
      out += text(String(n), cx, baseline + n * ROW_H, {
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

  out += text(stats.label, x + 18, y + 71, { size: 13, weight: 650, fill: theme.ink });
  out += text(stats.note, x + 18, y + 87, { size: 10.5, weight: 500, fill: theme.muted });
  return out;
}

function chartPanel(theme) {
  const x = 540.5;
  const y = 122.5;
  const w = 291;
  const h = 203;
  const left = 556;
  const right = 816;
  const baseline = 282;
  const maxH = 108;
  const slot = (right - left) / STATS.months.values.length;
  const values = STATS.months.values;
  const max = Math.max(...values);
  const decIndex = values.length - 1;
  const decValue = values[decIndex];
  const total = values.reduce((a, b) => a + b, 0);
  let out = rect(x, y, w, h, { rx: 13, fill: theme.panel, stroke: theme.border, strokeWidth: 1 });
  out += text('CONTRIBUTIONS \u00b7 2026', left, 144, {
    size: 9.5,
    weight: 700,
    family: MONO,
    fill: theme.muted,
    spacing: 1.2,
  });

  for (const gy of [baseline - maxH, baseline - maxH / 2]) {
    out += `<line x1="${left}" y1="${gy}" x2="${right}" y2="${gy}" stroke="${theme.line}" stroke-width="1" stroke-dasharray="2 5" opacity="0.8"/>`;
  }
  out += `<line x1="${left}" y1="${baseline}" x2="${right}" y2="${baseline}" stroke="${theme.line}" stroke-width="1"/>`;

  values.forEach((value, i) => {
    const cx = left + (i + 0.5) * slot;
    const isDec = i === decIndex;
    if (isDec) {
      const barH = maxH;
      const top = baseline - barH;
      out += `<rect x="${num(cx - 5.5)}" y="${top}" width="11" height="${barH}" rx="3" fill="${theme.accent}">` +
        `<animate attributeName="height" from="0" to="${barH}" dur="1.15s" begin="0.4s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 1 0.3 1"/>` +
        `<animate attributeName="y" from="${baseline}" to="${top}" dur="1.15s" begin="0.4s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines="0.16 1 0.3 1"/>` +
        `</rect>`;
      out += text(String(value), num(cx), top - 8, {
        size: 11.5,
        weight: 700,
        family: MONO,
        fill: theme.accent,
        anchor: 'middle',
        cls: 'appear',
        style: 'animation-delay:1s',
      });
    } else if (value > 0) {
      const barH = Math.max(4, Math.round((value / max) * maxH));
      const top = baseline - barH;
      out += rect(num(cx - 5), top, 10, barH, { rx: 2, fill: theme.accent, fillOpacity: 0.42 });
      out += text(String(value), num(cx), top - 6, {
        size: 9.5,
        weight: 600,
        family: MONO,
        fill: theme.muted,
        anchor: 'middle',
      });
    } else {
      out += rect(num(cx - 4), baseline - 2, 8, 2, { rx: 1, fill: theme.line });
    }
    const label = STATS.months.labels[i];
    out += text(label, num(cx), 299, {
      size: 9.5,
      weight: isDec ? 700 : 600,
      family: MONO,
      fill: isDec ? theme.accent : theme.faint,
      anchor: 'middle',
    });
  });

  out += text(`${decValue} of ${total} contributions landed in December.`, left, 318, {
    size: 10.5,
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

function buildSvg(themeName) {
  const theme = THEMES[themeName];
  const desc = `${STATS.year} shipping log: ${STATS.title} ${STATS.counters
    .map((c) => `${c.value} ${c.label} ${c.note}`)
    .join(', ')}. ${STATS.months.values.at(-1)} of ${STATS.months.values.reduce((a, b) => a + b, 0)} GitHub contributions landed in December.`;

  const defs = `<defs><style>
text{font-kerning:normal}
.roll{animation:roll 1.45s cubic-bezier(.16,1,.3,1) both}
${Array.from({ length: 10 }, (_, d) => `.roll.r${d}{animation-name:r${d}}`).join('\n')}
.plus{animation:plusIn .45s ease-out both}
.appear{animation:appear .5s ease-out both}
@keyframes plusIn{from{opacity:0}to{opacity:1}}
@keyframes appear{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
${keyframes()}
@media (prefers-reduced-motion: reduce){
  .roll,.plus,.appear{animation:none!important}
}
</style></defs>`;

  let body = '';
  // Card
  body += rect(0.5, 0.5, W - 1, H - 1, { rx: 18, fill: theme.bg, stroke: theme.border, strokeWidth: 1 });
  // Header
  body += `<circle cx="32.5" cy="34" r="3.5" fill="${theme.accent}"/>`;
  body += text(`${STATS.year} \u00b7 SHIPPING LOG`, 44, 38, {
    size: 10.5,
    weight: 700,
    family: MONO,
    fill: theme.accent,
    spacing: 1.7,
  });
  body += `<rect x="704.5" y="23.5" width="127" height="24" rx="12" fill="${theme.accent}" fill-opacity="0.11" stroke="${theme.accent}" stroke-opacity="0.32" stroke-width="1"/>`;
  body += text(`SINCE ${STATS.since.toUpperCase()}`, 768, 39, {
    size: 10,
    weight: 700,
    family: MONO,
    fill: theme.accent,
    anchor: 'middle',
    spacing: 0.9,
  });
  body += text(STATS.title, 28, 77, { size: 26.5, weight: 700, fill: theme.ink, spacing: -0.5 });
  body += text(STATS.subtitle, 28, 101, { size: 13.2, weight: 500, fill: theme.muted });

  // Counters + chart
  STATS.counters.forEach((c, i) => { body += counterCard(c, i, theme); });
  body += chartPanel(theme);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="impact-title impact-desc">
<title id="impact-title">${esc(STATS.title)}</title>
<desc id="impact-desc">${esc(desc)}</desc>
${defs}
${body}
</svg>
`;
}

mkdirSync(OUT, { recursive: true });
for (const themeName of Object.keys(THEMES)) {
  const file = join(OUT, `impact-${themeName}.svg`);
  writeFileSync(file, buildSvg(themeName), 'utf8');
  console.log('wrote', file);
}
