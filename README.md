<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Ennyw/Ennyw/main/assets/hero-dark.svg?v=3">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Ennyw/Ennyw/main/assets/hero-light.svg?v=3">
    <img alt="Hi, I'm Elliot. Self-taught software developer. I like seeing ideas all the way through — from first sketch to something people can use." src="https://raw.githubusercontent.com/Ennyw/Ennyw/main/assets/hero-light.svg?v=3" width="860">
  </picture>
</p>

<p align="center">
  Mostly <b>TypeScript</b>, <b>React</b>, <b>Python</b> and <b>Node</b>; lately <b>on-device AI</b>, <b>Aiken</b> smart contracts on Cardano and developer tooling for <b>Midnight</b>.<br>
  <b>Open to software roles, freelance work and collaborations.</b>
</p>

<p align="center">
  <a href="https://ennyw.vercel.app"><img src="https://img.shields.io/badge/Portfolio-1a1918?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>
  <a href="https://ennyw.vercel.app/#contact"><img src="https://img.shields.io/badge/Email_me-c96442?style=for-the-badge&logo=gmail&logoColor=white" alt="Email me through my portfolio contact form"></a>
  <a href="https://github.com/Ennyw/Ennyw/discussions/new?category=general"><img src="https://img.shields.io/badge/GitHub_Discussions-1a1918?style=for-the-badge&logo=github&logoColor=white" alt="Start a GitHub discussion"></a>
</p>

## By the numbers

<!-- impact-card:start -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Ennyw/Ennyw/main/assets/impact-dark.svg?v=c3a7c10d47">
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Ennyw/Ennyw/main/assets/impact-light.svg?v=c3a7c10d47">
    <img alt="Open-source shipping log updated DEC 2026. Built to be useful. Tested to be trusted. In the last 12 months: 244 commits, 43 pull requests opened, 6 projects shipped, and 498 automated tests and checks across those projects. Tests and checks by project (498 total): Maitre 214, DiskMind 98, compact-lab-mcp 70, Gigsy 42, aiken-budget-diff 39, KC 35 (unit, contract, emulator and browser checks)." src="https://raw.githubusercontent.com/Ennyw/Ennyw/main/assets/impact-light.svg?v=c3a7c10d47" width="860">
  </picture>
</p>
<!-- impact-card:end -->

## What it's for

- **Let on-device AI find and tidy your files.** [`DiskMind`](https://github.com/Ennyw/diskmind) is an offline AI file organizer and disk cleaner for Windows. Find any file by describing it, tidy folders by what's inside each file, and see what's filling your disk, with CLIP and MiniLM running on your own PC. Tidying never deletes anything, and every move can be undone. [Download for Windows](https://github.com/Ennyw/diskmind/releases/latest/download/DiskMind-Setup.exe).
- **Give a coding agent real Compact feedback.** [`compact-lab-mcp`](https://github.com/Ennyw/compact-lab-mcp) is an MCP server and CLI for compiler diagnostics, circuit cost numbers, artifact checks, cost gates and devnet readiness. On npm and in the official MCP Registry.
  ```sh
  claude mcp add compact-lab -- npx -y compact-lab-mcp   # MCP server
  npx -y compact-lab-mcp doctor --self-test              # CLI: find compiler + run a probe
  ```
- **Stop an Aiken PR from quietly costing more.** [`aiken-budget-diff`](https://github.com/marketplace/actions/aiken-budget-diff) comments each test's memory and CPU delta on the PR and fails the build when costs grow past your threshold.
  ```yaml
  # after actions/checkout; the job needs pull-requests: write
  - uses: Ennyw/aiken-budget-diff@v0.2.0
    with:
      fail-threshold: 5
  ```
- **Keep a kitchen's food-safety day working offline.** [`KC`](https://ennyw.github.io/kc-kitchen-check/?demo) handles temperatures, deliveries, HACCP, allergens and inspector packs in a browser or a self-updating Windows app.
- **Answer reviews without auto-sending the risky ones.** [`Maitre`](https://github.com/Ennyw/maitre) drafts replies in a venue's voice; illness, legal and other sensitive reviews wait for a person.
- **Lock bounty rewards before work starts.** [`Gigsy`](https://gigsy-demo.vercel.app) is a Cardano bounty board with an Aiken Plutus V3 escrow. Preprod demo, not yet externally audited.
- **Run an AI inside the blockchain itself.** [`LovelaceLM`](https://github.com/Ennyw/lovelacelm) is a tiny language model whose weights and inference both run in Aiken smart contracts: every word it writes is one Cardano transaction the network checks. It writes badly, and that's not the point. [Watch the 47-second film](https://github.com/Ennyw/lovelacelm/blob/main/media/launch-film.mp4).

## Open source

<table>
<tr>
<td width="50%" valign="top">
<h3>Aiken &amp; Cardano</h3>
<ul>
  <li><b><a href="https://github.com/aiken-lang/aiken/pull/1488">aiken-lang/aiken#1488</a></b> (open)<br>
  Fixes <code>aiken fmt</code> dropping the braces around <code>fail</code>, <code>todo</code> and <code>trace</code> in binary expressions. Snapshot test included.</li>
  <li><b><a href="https://github.com/marketplace/actions/aiken-budget-diff">aiken-budget-diff</a></b> · v0.2.0 on the Marketplace<br>
  GitHub Action that comments each Aiken test's memory and CPU delta on a PR, and fails builds on regressions. Suggested for <a href="https://github.com/aiken-lang/awesome-aiken/pull/25">awesome-aiken</a>.</li>
  <li><b><a href="https://github.com/Ennyw/lovelacelm">LovelaceLM</a></b> · on-chain inference<br>
  A ~30k-parameter transformer whose full forward pass runs in two Plutus V3 contracts, one token per transaction at ~85% of a mainnet transaction's compute. 66 generation transactions on Preprod, with CI checking the deployed script hashes.</li>
  <li><b><a href="https://github.com/Ennyw/Gigsy">Gigsy</a></b> · Plutus V3 escrow<br>
  Cardano bounty board where rewards lock on-chain before work starts. 14 contract tests and 28 emulator checks; preprod demo, not yet audited.</li>
</ul>
<p>
  <a href="https://github.com/marketplace/actions/aiken-budget-diff"><img src="https://img.shields.io/badge/Marketplace-aiken--budget--diff%20v0.2.0-3d7a52?style=flat-square&logo=githubactions&logoColor=white" alt="aiken-budget-diff on the GitHub Marketplace"></a>
  <a href="https://github.com/Ennyw/Gigsy"><img src="https://img.shields.io/badge/Gigsy-Cardano%20bounty%20board-0033AD?style=flat-square&logo=cardano&logoColor=white" alt="Gigsy: Cardano bounty board"></a>
  <a href="https://github.com/Ennyw/aiken-budget-diff/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Ennyw/aiken-budget-diff/ci.yml?branch=main&style=flat-square&label=ci" alt="aiken-budget-diff CI status"></a>
  <a href="https://github.com/Ennyw/Gigsy/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Ennyw/Gigsy/ci.yml?branch=main&style=flat-square&label=ci" alt="Gigsy CI status"></a>
</p>
</td>
<td width="50%" valign="top">
<h3>Midnight &amp; Compact</h3>
<ul>
  <li><b><a href="https://github.com/Ennyw/compact-lab-mcp">compact-lab-mcp</a></b> · npm + MCP Registry<br>
  MIT MCP server and CLI for the Compact dev loop: compiler diagnostics, circuit <code>k</code>/rows, artifact checks, cost gates and devnet readiness. <code>compact-lab-mcp@1.0.0</code> is live on <a href="https://www.npmjs.com/package/compact-lab-mcp">npm</a> and the official MCP Registry; 67 tests, verified with Compact 0.37.0 on Ubuntu and macOS.</li>
  <li><b><a href="https://github.com/midnightntwrk/setup-compact-action/pull/30">setup-compact-action#30</a></b> (open)<br>
  Found the cache restored only the launcher; now caches the compiler, skips redundant downloads and surfaces the real error on bad version pins (<a href="https://github.com/midnightntwrk/setup-compact-action/issues/29">issue #29</a>).</li>
  <li><b>Ecosystem:</b> proposed a <a href="https://github.com/midnightntwrk/midnight-expert/issues/320">Compact Lab plugin for Midnight Expert</a> and opened <a href="https://github.com/midnightntwrk/midnight-awesome-dapps/pull/211">Awesome Midnight #211</a> to list Compact Lab MCP under Developer Tools.</li>
</ul>
<p>
  <a href="https://www.npmjs.com/package/compact-lab-mcp"><img src="https://img.shields.io/npm/v/compact-lab-mcp?style=flat-square&label=npm&color=c96442" alt="compact-lab-mcp on npm"></a>
  <img src="https://img.shields.io/badge/MCP%20Registry-live-3d7a52?style=flat-square" alt="Listed in the official MCP Registry">
  <a href="https://github.com/Ennyw/compact-lab-mcp/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Ennyw/compact-lab-mcp/ci.yml?branch=main&style=flat-square&label=ci" alt="compact-lab-mcp CI status"></a>
</p>
</td>
</tr>
</table>

<p align="center"><sub><b>Also:</b> four record-setting entries in <a href="https://github.com/Ryun1/improve.blue/pulls?q=is%3Apr+author%3AEnnyw">improve.blue</a>'s ML-DSA-44 verification challenge in C, from 1.50× to 2.275×.</sub></p>

## Selected work

<table>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/Ennyw/diskmind/blob/main/docs/DiskMind-launch.mp4"><img src="https://raw.githubusercontent.com/Ennyw/diskmind/main/docs/launch-preview.gif" alt="From the DiskMind launch film: a pile of 244 files streams into seven drawers while a counter of loose files drops to two" width="100%"></a>
<br>
<sub>244 files put away in seconds. Every file name in the film is made up.</sub>
</td>
<td width="50%" valign="top">
<h3><a href="https://github.com/Ennyw/diskmind">DiskMind</a> <sub>· offline AI file organizer and disk cleaner</sub></h3>
Find any file by describing it, tidy messy folders by what's inside each file, and free up space, all on your own PC. It names files sensibly and learns from every correction.
<br><br>
<sub>CLIP and MiniLM on ONNX Runtime with no cloud and no GPU, few-shot learning from corrections, crash-safe undo, and a Windows installer that every release installs, tests and uninstalls in CI.</sub>
<br><br>
<a href="https://github.com/Ennyw/diskmind/blob/main/docs/DiskMind-launch.mp4">Watch (48s, sound)</a> · <a href="https://github.com/Ennyw/diskmind/releases/latest">Download for Windows</a> · <a href="https://github.com/Ennyw/diskmind">Source</a>
</td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/Ennyw/kc-kitchen-check"><img src="https://raw.githubusercontent.com/Ennyw/kc-kitchen-check/main/docs/today.png" alt="KC app"></a>
<h3><a href="https://github.com/Ennyw/kc-kitchen-check">KC</a> <sub>· offline-first web app + Windows app</sub></h3>
Food-safety records that follow a kitchen's day: temperatures, deliveries, checks, allergens and inspector packs.
<br><br>
<sub>Hash-chained records, Web Bluetooth, a PWA that works offline, verified auto-updates and 35 real-browser tests in CI.</sub>
<br><br>
<a href="https://ennyw.github.io/kc-kitchen-check/?demo">Live demo</a> · <a href="https://github.com/Ennyw/kc-kitchen-check/blob/main/docs/kc-tour.mp4">1-minute tour</a> · <a href="https://github.com/Ennyw/kc-kitchen-check">Source</a>
</td>
<td width="50%" valign="top">
<a href="https://github.com/Ennyw/maitre/blob/main/docs/Maitre-video.mp4"><img src="https://raw.githubusercontent.com/Ennyw/maitre/main/docs/img/video-preview.gif" alt="Maitre promo video: happy reviews get answered, sensitive ones are held for a person, a reply is drafted in your own voice, then a tour of the inbox, Insights, Regulars and Shadow check" width="100%"></a>
<h3><a href="https://github.com/Ennyw/maitre">Maitre</a> <sub>· AI desktop app</sub></h3>
Reply drafts for Google reviews in a venue's own voice. Easy reviews get answered; anything risky waits for a person.
<br><br>
<sub>Any LLM provider, triage rules in code, email/Telegram/Slack alerts, a Windows installer and a 65-review safety eval.</sub>
<br><br>
<a href="https://github.com/Ennyw/maitre/blob/main/docs/Maitre-video.mp4">Watch (40s, sound)</a> · <a href="https://github.com/Ennyw/maitre/releases/latest">Download for Windows</a> · <a href="https://github.com/Ennyw/maitre">Source</a>
</td>
</tr>
</table>

<table>
<tr>
<td width="50%" valign="top">
<h3><a href="https://github.com/Ennyw/Gigsy">Gigsy</a> <sub>· open-source Cardano bounty board</sub></h3>
Teams post paid tasks and rewards lock in an on-chain escrow before anyone starts.
<br><br>
<sub>Aiken Plutus V3 escrow (lock, award, refund), 14 contract tests, 28 Lucid emulator checks, contract-drift CI, React + TypeScript and CIP-30 wallet sign-in.</sub>
<br><br>
<sub><b>Preprod demo only</b> — the escrow contract is tested but not yet externally audited.</sub>
<br><br>
<a href="https://gigsy-demo.vercel.app">Live demo</a> · <a href="https://github.com/Ennyw/Gigsy/blob/main/docs/demo.mp4">80-second walkthrough</a> · <a href="https://github.com/Ennyw/Gigsy">Source</a>
</td>
<td width="50%" valign="top">
<a href="https://gigsy-demo.vercel.app"><img src="https://raw.githubusercontent.com/Ennyw/Gigsy/main/docs/demo.gif" alt="Gigsy walkthrough: browsing the board, signing in with a wallet, applying for a bounty and posting one" width="100%"></a>
<br>
<sub>Browse the board, sign in with a wallet, apply for a bounty and post one.</sub>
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
![ONNX Runtime](https://img.shields.io/badge/ONNX_Runtime-1a1918?style=flat-square&logo=onnx&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-1a1918?style=flat-square&logo=githubactions&logoColor=white)

<p align="center"><sub><b>How I work:</b> see it through from first sketch to shipped release. Test what users touch. Leave people in control of anything risky.</sub></p>

## Let's talk

<p align="center">
  Open to software roles, freelance work and collaborations — happy to work in whatever stack the job needs.
</p>

<p align="center">
  <a href="https://ennyw.vercel.app/#contact"><img src="https://img.shields.io/badge/Send_me_a_message-c96442?style=for-the-badge&logo=gmail&logoColor=white" alt="Send me a message through my portfolio"></a>
  <a href="https://ennyw.vercel.app"><img src="https://img.shields.io/badge/See_my_portfolio-1a1918?style=for-the-badge&logo=vercel&logoColor=white" alt="Portfolio"></a>
  <a href="https://github.com/Ennyw/Ennyw/discussions/new?category=general"><img src="https://img.shields.io/badge/Start_a_discussion-1a1918?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Discussions"></a>
</p>

<p align="center"><sub>Prefer email? The contact form on my portfolio sends straight to my inbox without publishing my address. GitHub Discussions works too.</sub></p>
