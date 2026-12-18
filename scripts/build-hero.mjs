#!/usr/bin/env node
// Builds assets/hero-light.svg and assets/hero-dark.svg: the self-hosted animated intro
// at the top of the profile README. Transparent background, same palette and typography as the
// impact card. On a ~20s loop the title types in letter by letter with a caret that stays
// attached to the last letter, the subtitle cycles through three lines with a typewriter
// reveal, and the finished title keeps a blinking coral caret. Everything is static under
// prefers-reduced-motion.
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

// Loop timeline, in seconds.
const SLOT = 6.2;                  // time each subtitle line gets
const SUB_START = 1.8;             // subtitles begin once the title has finished typing
const LOOP = SUB_START + SUBTITLES.length * SLOT; // 20.4s
const TITLE_START = 0.25;
const TITLE_STEP = 0.095;          // delay between title letters
const TITLE_HOLD_END = LOOP - 0.55; // title starts fading out here...
const TITLE_FADE_END = LOOP - 0.2;  // ...and is gone by here
const SUB_LINE_START = 0.05;       // pause after a subtitle slot begins
const TYPE_STEP = 0.032;           // delay between subtitle characters
const CHAR_FADE = 0.07;            // time for one subtitle character to fade in
const SUB_OUT_START = 5.0;         // line starts fading out this long into its slot
const SUB_OUT_END = 5.4;           // ...and is gone by here

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const glyph = (ch) => (ch === ' ' ? '&#160;' : esc(ch));
const pct = (seconds) => `${((seconds / LOOP) * 100).toFixed(3)}%`;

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

// True incremental typing: one centred <text> per prefix, each visible for a single step, with
// the caret sitting right after the last typed letter. The full title then holds with a blinking
// caret until it fades out and the loop restarts.
function titleTimeline(theme) {
  const chars = [...TITLE];
  const cx = W / 2;
  let css = '';
  let body = '';
  const caretAttrs = (blink) =>
    `${blink ? 'class="caret" ' : ''}dx="8" font-size="43" font-weight="400" fill="${theme.accent}"`;
  const glyphCaret = '\u258f';

  for (let n = 1; n <= chars.length; n++) {
    const start = TITLE_START + (n - 1) * TITLE_STEP;
    const isFull = n === chars.length;
    const name = `tp${n}`;
    css += `.${name}{animation:${name} ${LOOP}s linear infinite}\n`;
    if (isFull) {
      css +=
        `@keyframes ${name}{0%{opacity:0}${pct(start - 0.03)}{opacity:0}${pct(start)}{opacity:1}` +
        `${pct(TITLE_HOLD_END)}{opacity:1}${pct(TITLE_FADE_END)}{opacity:0}100%{opacity:0}}\n`;
    } else {
      const end = start + TITLE_STEP;
      css +=
        `@keyframes ${name}{0%{opacity:0}${pct(start - 0.03)}{opacity:0}${pct(start)}{opacity:1}` +
        `${pct(end - 0.03)}{opacity:1}${pct(end)}{opacity:0}100%{opacity:0}}\n`;
    }
    const prefix = chars.slice(0, n).join('');
    const cls = isFull ? `tstep tfull ${name}` : `tstep ${name}`;
    body +=
      `<text class="${cls}" x="${cx}" y="88" font-family="${FONT}" font-size="50" font-weight="700" ` +
      `fill="${theme.ink}" text-anchor="middle" letter-spacing="-1.2">` +
      `${esc(prefix)}<tspan ${caretAttrs(isFull)}>${glyphCaret}</tspan></text>`;
  }
  return { css, body };
}

function subtitleTimeline() {
  let css = '';
  let charIndex = 0;
  const lines = SUBTITLES.map((line, k) => {
    const chars = [...line];
    const base = SUB_START + k * SLOT;
    let spans = '';
    chars.forEach((ch, i) => {
      const appear = base + SUB_LINE_START + i * TYPE_STEP;
      const visible = appear + CHAR_FADE;
      const outStart = base + SUB_OUT_START;
      const outEnd = base + SUB_OUT_END;
      const name = `s${charIndex}`;
      css +=
        `.${name}{animation:${name} ${LOOP}s linear infinite}\n` +
        `@keyframes ${name}{0%{opacity:0}${pct(appear)}{opacity:0}${pct(visible)}{opacity:1}` +
        `${pct(outStart)}{opacity:1}${pct(outEnd)}{opacity:0}100%{opacity:0}}\n`;
      spans += `<tspan class="sc ${name}">${glyph(ch)}</tspan>`;
      charIndex++;
    });
    return `<text class="sub sub-${k}" x="${W / 2}" y="120" font-family="${FONT}" font-size="14.5" font-weight="500" text-anchor="middle">${spans}</text>`;
  });
  return { css, lines: lines.join('') };
}

function buildSvg(themeName) {
  const t = THEMES[themeName];
  const cx = W / 2;
  const title = titleTimeline(t);
  const { css: timelineCss, lines: subtitleLines } = subtitleTimeline();
  const titleCss = title.css;
  const titleBody = title.body;

  const defs = `<defs><style>
text{font-kerning:normal}
.rise{animation:rise .75s cubic-bezier(.16,1,.3,1) both}
.tstep{opacity:0}
.caret{animation:blink 1.1s step-end infinite}
.sc{opacity:0}
@keyframes rise{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
${titleCss}${timelineCss}@media (prefers-reduced-motion: reduce){
  .rise,.tstep,.sc,.caret{animation:none!important}
  .tstep:not(.tfull),.sub-1,.sub-2{display:none}
  .tfull,.sc{opacity:1!important}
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

  // Typing title
  body += titleBody;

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
