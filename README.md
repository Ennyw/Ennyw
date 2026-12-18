<div align="center">
  <a href="https://github.com/Ennyw"><img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&pause=1200&color=C96442&center=true&vCenter=true&width=760&lines=Hi%2C+I%27m+Elliot+%F0%9F%91%8B;Self-taught+software+developer.;I+like+seeing+ideas+all+the+way+through.;From+first+sketch+to+shipped.;TypeScript+%C2%B7+React+%C2%B7+Python+%C2%B7+Aiken" alt="Hi, I'm Elliot, a self-taught software developer."></a>
</div>

<p align="center">
  I'm a self-taught software developer who likes seeing an idea all the way through — from the first sketch to something people can install and use.<br>
  Mostly <b>TypeScript</b>, <b>React</b>, <b>Python</b> and <b>Node</b>; lately also <b>Aiken</b> smart contracts on Cardano and developer tooling for <b>Midnight</b>.
</p>

<p align="center"><b>Open to software roles, freelance work and collaborations.</b></p>

<p align="center">
  <a href="https://ennyw.vercel.app"><img src="https://img.shields.io/badge/Portfolio-1a1918?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>
  <a href="https://ennyw.vercel.app/#contact"><img src="https://img.shields.io/badge/Email_me-c96442?style=for-the-badge&logo=gmail&logoColor=white" alt="Email me through my portfolio contact form"></a>
  <a href="https://github.com/Ennyw/Ennyw/discussions/new?category=general"><img src="https://img.shields.io/badge/GitHub_Discussions-1a1918?style=for-the-badge&logo=github&logoColor=white" alt="Start a GitHub discussion"></a>
</p>

## Open source

<table>
<tr>
<td width="50%" valign="top">
<h3>🌱 Aiken &amp; Cardano</h3>
<p>Open-source work across the Aiken compiler, tooling and smart contracts.</p>
<ul>
  <li><b>Compiler fix · <a href="https://github.com/aiken-lang/aiken/pull/1488">aiken-lang/aiken#1488</a></b> (open PR)<br>
  Keeps the braces around <code>fail</code>, <code>todo</code> and <code>trace</code> in binary expressions. <code>aiken fmt</code> was dropping them, so formatted code stopped compiling. Includes a snapshot test plus <code>cargo test</code>, <code>clippy</code> and <code>fmt</code> checks.</li>
  <li><b><a href="https://github.com/marketplace/actions/aiken-budget-diff">aiken-budget-diff</a> · v0.2.0 on the Marketplace</b><br>
  A GitHub Action that runs <code>aiken check</code> on a PR and its base, comments the memory and CPU delta for every unit test, and can fail the build on cost regressions. Open <a href="https://github.com/aiken-lang/awesome-aiken/pull/25">awesome-aiken PR #25</a> suggests it for the Aiken resources list; tested on seven public Aiken projects.</li>
  <li><b><a href="https://github.com/Ennyw/Gigsy">Gigsy</a> · Plutus V3 escrow in Aiken</b><br>
  Open-source Cardano bounty board where rewards are locked on-chain before work starts. 14 contract tests with <code>aiken check</code> and 28 emulator checks covering lock, award, refund and rejection paths.</li>
</ul>
<p>
  <a href="https://github.com/marketplace/actions/aiken-budget-diff"><img src="https://img.shields.io/badge/Marketplace-aiken--budget--diff%20v0.2.0-3d7a52?style=flat-square&logo=githubactions&logoColor=white" alt="aiken-budget-diff on the GitHub Marketplace"></a>
  <a href="https://github.com/Ennyw/Gigsy"><img src="https://img.shields.io/badge/Aiken-Plutus%20V3-6C47FF?style=flat-square" alt="Aiken and Plutus V3"></a>
</p>
</td>
<td width="50%" valign="top">
<h3>🌙 Midnight &amp; Compact</h3>
<p>Tools and fixes for the Midnight Compact developer loop.</p>
<ul>
  <li><b><a href="https://github.com/Ennyw/compact-lab-mcp">Compact Lab MCP</a> · npm + MCP Registry</b><br>
  MIT-licensed MCP server and CLI for agent-driven Compact builds: real compiler diagnostics, per-circuit <code>k</code>/rows, artifact integrity and stale-build checks, cost gates and <code>zk-budget.json</code> interop, devnet readiness and A/B design comparison. <code>compact-lab-mcp@1.0.0</code> is live on <a href="https://www.npmjs.com/package/compact-lab-mcp">npm</a> and listed in the official MCP Registry as <code>io.github.Ennyw/compact-lab-mcp</code>. 67 tests; verified against Compact 0.37.0 on Ubuntu and macOS, plus a live proof-server 9.0.2 probe.</li>
  <li><b>Upstream fix · <a href="https://github.com/midnightntwrk/setup-compact-action/issues/29">issue #29</a> / <a href="https://github.com/midnightntwrk/setup-compact-action/pull/30">PR #30</a></b> (open)<br>
  Found that the setup action's cache restored only the launcher, so every CI run downloaded the Compact compiler again. The fix caches the compiler, skips redundant downloads and makes bad version pins fail with the real error.</li>
  <li><b>Ecosystem</b><br>
  Proposed a <a href="https://github.com/midnightntwrk/midnight-expert/issues/320">Compact Lab plugin for Midnight Expert</a> and opened <a href="https://github.com/midnightntwrk/midnight-awesome-dapps/pull/211">Awesome Midnight PR #211</a> to list Compact Lab MCP under Developer Tools.</li>
</ul>
<p>
  <a href="https://www.npmjs.com/package/compact-lab-mcp"><img src="https://img.shields.io/npm/v/compact-lab-mcp?style=flat-square&label=npm&color=c96442" alt="compact-lab-mcp on npm"></a>
  <img src="https://img.shields.io/badge/MCP%20Registry-live-3d7a52?style=flat-square" alt="Listed in the official MCP Registry">
</p>
</td>
</tr>
</table>

<p align="center"><sub><b>Also:</b> four record-setting entries in <a href="https://github.com/Ryun1/improve.blue/pulls?q=is%3Apr+author%3AEnnyw">improve.blue</a>'s ML-DSA-44 post-quantum verification challenge in C, from 1.50× to 2.275×.</sub></p>

## Selected work

<table>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/Ennyw/kc-kitchen-check"><img src="https://raw.githubusercontent.com/Ennyw/kc-kitchen-check/main/docs/today.png" alt="KC app"></a>
<h3><a href="https://github.com/Ennyw/kc-kitchen-check">KC</a> <sub>· offline-first web app + Windows app</sub></h3>
Food-safety records that follow a kitchen's day: temperatures, deliveries, checks, allergens and inspector packs.
<br><br>
<sub><b>Built with:</b> IndexedDB storage tested with a year of data (22,000+ records), tamper-evident hash-chained records, Web Bluetooth, a PWA with a service worker, a Python desktop wrapper with verified auto-updates, and 20 real-browser tests in CI.</sub>
<br><br>
<a href="https://ennyw.github.io/kc-kitchen-check/?demo">Live demo</a> · <a href="https://github.com/Ennyw/kc-kitchen-check/blob/main/docs/kc-tour.mp4">1-minute tour</a>
</td>
<td width="50%" valign="top">
<a href="https://github.com/Ennyw/maitre/blob/main/docs/Maitre-video.mp4"><img src="https://raw.githubusercontent.com/Ennyw/maitre/main/docs/img/video-preview.gif" alt="Maitre promo video: happy reviews get answered, sensitive ones are held for a person, a reply is drafted in your own voice, then a tour of the inbox, Insights, Regulars and Shadow check" width="100%"></a>
<h3><a href="https://github.com/Ennyw/maitre">Maitre</a> <sub>· AI desktop app</sub></h3>
Reply drafts for Google reviews, in a venue's own voice. Easy reviews get answered; anything risky waits for a person.
<br><br>
<sub><b>Watch (40s, with sound):</b> happy reviews answered, sensitive ones held for a person, and a quick tour of the app. Made-up reviews only.</sub>
<br><br>
<sub><b>Built with:</b> LLM integration with any provider, triage rules in code and human-in-the-loop review, a Flask app packaged as a Windows installer, email, Telegram and Slack alerts, and a 65-review safety eval.</sub>
<br><br>
<a href="https://github.com/Ennyw/maitre/blob/main/docs/Maitre-video.mp4">Watch the promo video</a> · <a href="https://github.com/Ennyw/maitre/releases/latest">Download for Windows</a>
</td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top">
<h3><a href="https://github.com/Ennyw/Gigsy">Gigsy</a> <sub>· open-source Cardano bounty board</sub></h3>
An MIT-licensed bounty board where teams post paid tasks and rewards can be locked in an on-chain escrow before anyone starts.
<br><br>
<ul>
  <li><b>Aiken escrow, Plutus V3:</b> lock, award and refund rules; the "In escrow" tag shows only when the lock is verified on-chain.</li>
  <li><b>Tested:</b> 14 <code>aiken check</code> contract tests and 28 end-to-end checks in Lucid's emulator; CI rebuilds the contract and fails if the app's <code>plutus.json</code> drifts.</li>
  <li><b>Full stack:</b> React + TypeScript, CIP-30 wallet sign-in verified server-side, Supabase auth and profiles, live on Cardano Preprod.</li>
</ul>
<sub><b>Preprod demo only</b> — the escrow contract is tested but not yet externally audited.</sub>
<br><br>
<a href="https://gigsy-demo.vercel.app">Live demo</a> · <a href="https://github.com/Ennyw/Gigsy/blob/main/docs/demo.mp4">80-second walkthrough</a> · <a href="https://github.com/Ennyw/Gigsy">Source</a>
</td>
<td width="50%" valign="top">
<a href="https://gigsy-demo.vercel.app"><img src="https://raw.githubusercontent.com/Ennyw/Gigsy/main/docs/demo.gif" alt="Gigsy walkthrough: browsing the board, signing in with a wallet, applying for a bounty and posting one" width="100%"></a>
<br>
<sub>Walkthrough: browse the board, sign in with a wallet, apply for a bounty and post one.</sub>
</td>
</tr>
</table>

## Toolbox

![TypeScript](https://img.shields.io/badge/TypeScript-1a1918?style=flat-square&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-1a1918?style=flat-square&logo=javascript&logoColor=white)
![React](https://img.shields.io/badge/React-1a1918?style=flat-square&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-1a1918?style=flat-square&logo=nodedotjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-1a1918?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-1a1918?style=flat-square&logo=flask&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-1a1918?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-1a1918?style=flat-square&logo=tailwindcss&logoColor=white)
![Aiken](https://img.shields.io/badge/Aiken-6C47FF?style=flat-square&logoColor=white)
![Cardano](https://img.shields.io/badge/Cardano-1a1918?style=flat-square&logo=cardano&logoColor=white)
![Midnight Compact](https://img.shields.io/badge/Midnight_Compact-1a1918?style=flat-square&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-1a1918?style=flat-square&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-1a1918?style=flat-square&logo=githubactions&logoColor=white)

## How I work

- **See it through.** From the interface to the installer, the auto-updates, the docs and a demo anyone can open.
- **Test what users touch.** Real-browser tests, contract tests and emulator checks in CI on every push.
- **Leave people in control.** Local-first where it fits, no secrets in code, and nothing risky without a person's say-so.

## Contributions

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Ennyw/Ennyw/output/snake-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Ennyw/Ennyw/output/snake.svg">
    <img alt="A snake eating my GitHub contribution graph" src="https://raw.githubusercontent.com/Ennyw/Ennyw/output/snake.svg" width="100%">
  </picture>
</p>

## Let's talk

I'm open to software roles, freelance work and collaborations — and happy to work in whatever stack the job needs.

<p>
  <a href="https://ennyw.vercel.app/#contact"><img src="https://img.shields.io/badge/Send_me_a_message-c96442?style=for-the-badge&logo=gmail&logoColor=white" alt="Send me a message through my portfolio"></a>
  <a href="https://ennyw.vercel.app"><img src="https://img.shields.io/badge/See_my_portfolio-1a1918?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>
  <a href="https://github.com/Ennyw/Ennyw/discussions/new?category=general"><img src="https://img.shields.io/badge/Start_a_discussion-1a1918?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Discussions"></a>
</p>

<sub>Prefer email? The contact form on my portfolio sends straight to my inbox without publishing my address. GitHub Discussions also works.</sub>
