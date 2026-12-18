#!/usr/bin/env node
// Builds assets/hero-light.svg and assets/hero-dark.svg: the self-hosted animated intro
// at the top of the profile README. Transparent background, same palette and typography as the
// impact card. The title types in once; the subtitle cycles through three lines with a typewriter
// reveal; the coral caret blinks continuously. Everything is static under prefers-reduced-motion.
// Run with:  node scripts/build-hero.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');

const W = 860;
const H = 140;

const FONT = "'Segoe UI', system-ui, -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'Cascadia Code', 'JetBrains Mono', Consolas, 'SFMono-Regular', Menlo, monospace";

// Mirrors GitHub's light and dark surfaces (white / #0d1117) with the profile's coral accent.
const THEMES = {
  light: {
    ink: '#1f2328',
    muted: '#59636e',
    faint: '#8b949e',
    line: '#d8dee4',
    accent: '#c96442',
  },
  dark: {
    ink: '#f0f6fc',
    muted: '#9198a1',
    faint: '#6e7681',
    line: '#30363d',
    accent: '#e0805f',
  },
};

const KICKER = 'SELF-TAUGHT SOFTWARE DEVELOPER';
const TITLE = "Hi, I'm Elliot.";
const SUBTITLES = [
  'I like seeing ideas all the way through \u2014 from first sketch to something people can use.',
  'Built to be useful, tested to be trusted \u2014 apps, developer tools and smart contracts.',
  'Self-taught and open source: tools for Cardano, Midnight, kitchens and reviews.',
];

// Typewriter timeline, in seconds.
const TITLE_START = 0.18;
const TITLE_STEP = 0.045;
const SLOT = 6.4;               // time each subtitle line gets
const LINE_START = 0.1;         // pause after a slot begins
const TYPE_STEP = 0.034;        // delay between characters
const CHAR_FADE = 0.07;         // time for one character to fade in
const OUT_START = 5.0;          // line starts fading out this long into its slot
const OUT_END = 5.4;            // ...and is gone by here
const LOOP = SUBTITLES.length * SLOT;

const num = (n) => Number(n.toFixed(2));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const glyph = (ch) => (ch === ' ' ? '&#160;' : esc(ch));

function text(content, x, y, opts = {}) {
  const { size = 14, weight = 500, fill, family = FONT, anchor = 'start', spacing, cls, style } = opts;
  const attrs = [
    `x="${x}"`,
    `y="${y}"`,
    `font-family="${family}"`,
    `font-size="${size}"`,
    `font-weight="${weight}"`,
    `fill="${fill}"`,
    anchor !== 'start' ? `text-anchor="${anchor}"` : '',
    spacing !== undefined ? `letter-spacing="${spacing}"` : '',
    cls ? `class="${cls}"` : '',
    style ? `style="${style}"` : '',
  ].filter(Boolean).join(' ');
  return `<text ${attrs}>${esc(content)}</text>`;
}

function subtitleTimeline() {
  let css = '';
  let lineIndex = 0;
  let charIndex = 0;
  const lines = SUBTITLES.map((line, k) => {
    const chars = [...line];
    let spans = '';
    chars.forEach((ch, i) => {
      const appear = k * SLOT + LINE_START + i * TYPE_STEP;
      const visible = appear + CHAR_FADE;
      const outStart = k * SLOT + OUT_START;
      const outEnd = k * SLOT + OUT_END;
      const p = (seconds) => `${num((seconds / LOOP) * 100)}%`;
      const name = `s${charIndex}`;
      css +=
        `.${name}{animation:${name} ${num(LOOP)}s linear infinite}\n` +
        `@keyframes ${name}{0%{opacity:0}${p(appear)}{opacity:0}${p(visible)}{opacity:1}` +
        `${p(outStart)}{opacity:1}${p(outEnd)}{opacity:0}100%{opacity:0}}\n`;
      spans += `<tspan class="sc ${name}">${glyph(ch)}</tspan>`;
      charIndex++;
    });
    lineIndex++;
    return `<text class="sub sub-${k}" x="${W / 2}" y="120" font-family="${FONT}" font-size="14.5" font-weight="500" text-anchor="middle">${spans}</text>`;
  });
  return { css, lines: lines.join('') };
}

function buildSvg(themeName) {
  const t = THEMES[themeName];
  const cx = W / 2;
  const { css: timelineCss, lines: subtitleLines } = subtitleTimeline();

  const defs = `<defs><style>
text{font-kerning:normal}
.rise{animation:rise .75s cubic-bezier(.16,1,.3,1) both}
.tc{opacity:0;animation:tcIn .12s ease-out both}
.caret{animation:blink 1.1s step-end infinite}
.sc{opacity:0}
@keyframes rise{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@keyframes tcIn{from{opacity:0}to{opacity:1}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
${timelineCss}@media (prefers-reduced-motion: reduce){
  .rise,.tc,.sc,.caret{animation:none!important}
  .tc,.sc{opacity:1!important}
  .sub-1,.sub-2{display:none}
}
</style></defs>`;

  let body = '';

  // Kicker with flanking hairlines
  body += `<g class="rise" style="animation-delay:.04s">`;
  body += `<line x1="168" y1="24" x2="300" y2="24" stroke="${t.line}" stroke-width="1"/>`;
  body += `<line x1="560" y1="24" x2="692" y2="24" stroke="${t.line}" stroke-width="1"/>`;
  body += text(KICKER, cx, 28, {
    size: 10.5,
    weight: 700,
    family: MONO,
    fill: t.accent,
    spacing: 1.7,
    anchor: 'middle',
  });
  body += `</g>`;

  // Title types in once, then the coral caret blinks next to it.
  let titleSpans = '';
  [...TITLE].forEach((ch, i) => {
    const delay = TITLE_START + i * TITLE_STEP;
    titleSpans += `<tspan class="tc" style="animation-delay:${num(delay)}s">${glyph(ch)}</tspan>`;
  });
  titleSpans += `<tspan class="caret" dx="8" font-size="43" font-weight="400" fill="${t.accent}">\u258f</tspan>`;
  body += `<text x="${cx}" y="88" font-family="${FONT}" font-size="50" font-weight="700" fill="${t.ink}" text-anchor="middle" letter-spacing="-1.2">${titleSpans}</text>`;

  // Cycling subtitles (all three share one text colour so the group is easy to theme)
  body += `<g fill="${t.muted}">${subtitleLines}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hero-title hero-desc">
<title id="hero-title">${esc(TITLE)}</title>
<desc id="hero-desc">${esc(`${KICKER}. ${SUBTITLES.join(' ')}`)}</desc>
${defs}
${body}
</svg>
`;
}

mkdirSync(ASSETS, { recursive: true });
for (const themeName of ['light', 'dark']) {
  const file = join(ASSETS, `hero-${themeName}.svg`);
  writeFileSync(file, buildSvg(themeName), 'utf8');
  console.log(`wrote ${file}`);
}
