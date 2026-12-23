---
title: "12. What's next"
description: The roadmap in plain words — done, in progress, later.
---

Readers: **owner**, **visitor**.

## Done

| Phase | What | When |
|---|---|---|
| v1 | Regular languages playground (DFA/NFA/regex, subset, product, closure) | 29 OCT 2026 |
| 0 | Audit of v1, formal semantics, ~90 questions, conformance suite | 08 NOV 2026 |
| 1 | Language core: lexer, parser with recovery, checker, interpreter | 08 NOV 2026 |
| 2–3 | Models, generic machines and simulator, languages, classes, `explore`, `fixpoint` | 08 NOV 2026 |
| 4 | The Pad on the v2 engine: share links, embeds, PWA, six viewports | 08 NOV 2026 |
| 5 | Front page, docs, SEO pages; live on Cloudflare at `delta.nandish.dev` | 09 NOV 2026 |
| 5b | `deltac`, `save`, the renderer, PNG/PDF export, REPL, cargo-dist | 09 NOV 2026 |
| 5c | This manual, behind a password gate | 11 NOV 2026 |
| 6 | Grammars (`cnf`, `parse` with CYK and Earley, `derive`, `to_pda`, `to_cfg`), Moore λ syntax and Mealy ↔ Moore, storage views in the Pad, four new tool pages | 11 NOV 2026 |
| 6b | `main` = `v2` (PR #6), deploys from GitHub Actions once the Cloudflare secrets exist; IBM Plex Mono as the one code font (Q-32); `pump`, `myhill_nerode`, `gnf`, bounded `is_ambiguous`, `to_single_tape`; the pumping-lemma tool page | 11 NOV 2026 |
| 7 | Polish: notation profiles hmu/linz (ε, union, blank), JFLAP import/export ("Open file…"), presentation mode, themes, one renderer for screen and export, TikZ compiled by tectonic in CI, axe-core WCAG 2.2 AA audit in both themes, the `sim/cost` step budget | 12 NOV 2026 |
| 7b | A Turing machine's tuple in each profile's book order: (Q, Σ, Γ, δ, q0, B, F) under hmu, □ under linz, (…, q_accept, q_reject) under the default (`notation/tuple`, conformance 78) | 30 NOV 2026 |

## Next

- **Before v2.0:** release `deltac` 2.0.0-rc.1 through Homebrew and crates.io (waits for the
  owner's tokens and the tap repo).
- **Performance, later:** a rolling-hash tape so a TM step doesn't copy the tape (branch
  `perf-tape-wip`).
- **Phase 8, mobile (built, not yet submitted):** Capacitor apps for Android and iOS: open
  `.delta` and JFLAP `.jff` files, share sheet for links and exports, haptics, Pad links open the app, CI builds.
  Waiting on the store accounts, signing secrets and review.

## Later

HTTP API on Cloudflare Workers, an MCP server so AI assistants can run and check Delta, accounts
and saved projects with short links, `choose` (nondeterministic programs), reductions, ω-automata.

## Questions they'll ask

1. **"What's the next big technical challenge?"** — Mobile: the Pad as Capacitor apps with
   offline files and the share sheet. In the engine, long Turing-machine runs (a tape that
   doesn't get copied every step).
2. **"Why mobile apps for this?"** — Students study on phones; offline file handling and the
   share sheet make it a study tool, and Capacitor reuses the web code.
3. **"What would an MCP server do?"** — Let an assistant write a Delta program, run it, read the
   JSON (including counterexamples) and fix it — a tight loop for teaching and grading.
4. **"What won't you build?"** — A proof assistant, or anything that hides undecidability.
5. **"When is v2 'done'?"** — Phases 1–7 are built, deployed, and `main` = `v2` (PR #6). v2.0
   ships with the first `deltac` release.

## Self-test

<details class="selftest"><summary>1. What did Phase 6 add?</summary>cnf, parse (CYK and Earley), derive, to_pda, to_cfg, Moore λ and Mealy ↔ Moore, storage views in the Pad, four tool pages.</details>
<details class="selftest"><summary>2. What did Phase 7 add?</summary>Notation profiles hmu/linz, JFLAP import/export, presentation mode, themes, one renderer, TikZ checked in CI, the WCAG 2.2 AA audit, the sim/cost budget.</details>
<details class="selftest"><summary>3. How will mobile apps be built?</summary>Capacitor around the web Pad.</details>
<details class="selftest"><summary>4. What's the MCP server for?</summary>AI assistants writing, running and fixing Delta programs.</details>
<details class="selftest"><summary>5. When were Phases 0–4 committed?</summary>08 NOV 2026.</details>
