#!/usr/bin/env node
// Builds assets/hero-light.svg and assets/hero-dark.svg: the self-hosted intro banner at the top
// of the profile README. Transparent background, same palette and typography as the impact card.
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
const SUBTITLE = 'I like seeing ideas all the way through \u2014 from first sketch to something people can use.';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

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

function buildSvg(themeName) {
  const t = THEMES[themeName];
  const cx = W / 2;

  const defs = `<defs><style>
text{font-kerning:normal}
.caret{animation:blink 1.05s step-end 4}
.rise{animation:rise .75s cubic-bezier(.16,1,.3,1) both}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
@keyframes rise{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@media (prefers-reduced-motion: reduce){
  .caret,.rise{animation:none!important}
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

  // Title with a blinking coral caret
  body += `<g class="rise" style="animation-delay:.12s">`;
  body += `<text x="${cx}" y="88" font-family="${FONT}" font-size="50" font-weight="700" fill="${t.ink}" text-anchor="middle" letter-spacing="-1.2">${esc(TITLE)}<tspan class="caret" dx="8" font-size="43" font-weight="400" fill="${t.accent}">\u258f</tspan></text>`;
  body += `</g>`;

  // Subtitle
  body += `<g class="rise" style="animation-delay:.22s">`;
  body += text(SUBTITLE, cx, 120, {
    size: 14.5,
    weight: 500,
    fill: t.muted,
    anchor: 'middle',
  });
  body += `</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="hero-title hero-desc">
<title id="hero-title">${esc(TITLE)}</title>
<desc id="hero-desc">${esc(`${KICKER}. ${SUBTITLE}`)}</desc>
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
