---
title: "War stories"
description: "Things that went wrong, how they were found, and what changed — told in situation, problem, action, result form."
---

Readers: **owner** (behavioral interviews). Tell each in under two minutes: situation, problem,
what you did, result, lesson.

## The spec's own example was false (Q-76)

- **Situation:** Phase 0 wrote the formal semantics and turned every example in the language spec
  into a conformance test.
- **Problem:** §6.4's example claimed that the language of words with as many 0s as 1s is
  regular, "by" the regex `(01)*`. That language isn't regular, and the regex doesn't even
  describe it: `"10"` is in the language but not in `(01)*`.
- **Action:** fixed §6.4 to a true claim (`count(w,'0') % 2 == 0` as Regular by
  `re"(1* 0 1* 0)* 1*"`) and kept the false one as conformance case 19, which must fail with an
  error and a witness.
- **Lesson:** executable specs catch errors in the spec itself. The false example became a test
  of the error path.

## "Ported" algorithms that didn't exist (Q-50, Q-51)

- **Situation:** the v2 plan said Hopcroft minimization and the decision procedures would be
  "ported from v1".
- **Problem:** the Phase 0 audit read every v1 module: v1 had **no minimization at all** and no
  equivalence, inclusion, emptiness, finiteness or universality — yet the very first example in
  the spec needs equivalence.
- **Action:** recorded it as Q-50/Q-51, re-estimated Phases 2–3 (+8–15 h), and built all four
  minimization algorithms and the decision procedures as new work, cross-tested against each
  other and brute force.
- **Lesson:** audit before you plan on reuse; a plan's "port" can hide a rewrite.

## GitHub locked Actions → Cloudflare

- **Situation:** v1 deployed through GitHub Actions to GitHub Pages.
- **Problem:** Actions became unavailable on the account (locked), so nothing could build or
  deploy through CI.
- **Action:** moved hosting to Cloudflare Pages with direct uploads from the Mac (pinned
  wrangler 4.42.0), kept `deploy.yml` ready on PR #6 for when Actions returns, moved the domain
  with one CNAME and a documented rollback.
- **Result:** v2 went live at `delta.nandish.dev` with Lighthouse 100 performance and SEO on the
  front page.
- **Bonus bug:** newer wrangler created `~/.wrangler` and then ignored the OAuth login — fixed by
  pinning and a runbook.

## The 300-state diagram cap

- **Situation:** users can determinize any NFA, and results can have thousands of states.
- **Problem:** layout takes seconds on thousands of nodes (Graphviz did then), and nobody can read
  such a picture.
- **Action:** `MAX_DRAWN_STATES = 300` in `DiagramPanel.tsx`: above it, the panel says how many
  states there are and points to the δ-table and tuple, which still show everything.
- **Lesson:** the right answer to "can't draw it fast" was "don't draw it" — with a clear
  message, not a spinner.

## The runaway preview

- **Situation:** the Pad's Lang view previews sample words of each language.
- **Problem:** the preview ran each sample word with a 200,000-step budget, ignoring the
  program's own budget. A Turing machine that moves right forever stores every configuration
  with its tape, so the preview grew quadratically and the worker was killed.
- **Action:** each sample word now gets min(1,000, the program's budget) steps; a regression test
  runs a runaway TM under the default budget.
- **Lesson:** every loop over user input needs the user's budget, including "helpful" UI ones.

## The budget that lied about cost (`sim/cost`)

- **Situation:** every run has a step budget (10,000,000 by default) so no program can hang.
- **Problem:** a Turing machine whose head runs right forever still ran for **minutes**, and the
  Pad's 10 s watchdog killed the worker. The budget counted configurations, but each one is a
  copy of a tape that grows by a cell every move: real work was steps × tape length.
- **Action:** made each configuration cost 1 + its tape cells (`sim/cost`, SEMANTICS §3 first,
  then 8 lines in `sim.rs`). Measured before and after; parked the deeper fix (a rolling-hash
  tape, no per-step copy) on branch `perf-tape-wip` rather than rush it.
- **Result:** the runaway TM reaches `unknown` after ~4,500 moves in 0.71 s; a machine on a
  100-cell tape still gets ~100,000 steps; machines without tapes are unchanged.
- **Lesson:** a budget has to measure the resource you care about. "Steps" was a proxy for time,
  and the proxy broke exactly on the input it existed for.

## The accessibility audit

- **Situation:** Phase 7 promised a WCAG 2.2 AA audit; the Pad had a careful dark theme and a
  newer light theme.
- **Problem:** axe-core found muted, faint and dim text below 4.5:1 contrast, accent text on the
  navy run-step bar failing in the light theme, scrollable tab panels and the editor unreachable
  by keyboard, and symbol buttons whose accessible names didn't match what they showed.
- **Action:** made the audit a test, not a one-off: `web/e2e/a11y.spec.ts` runs axe on the Pad,
  command palette, presentation mode and embed at all six viewports in both themes (48 audits in
  CI). Raised the three greys per theme, added an `--on-navy` token (light #285e7a, 4.6:1), made
  the panels focusable and renamed the buttons.
- **Result:** zero axe violations; any regression fails CI.
- **Lesson:** a theme needs its own contrast check — colours that pass on dark can fail on light,
  and only an automated audit across every layout catches all of them.

## TikZ that had never met LaTeX

- **Problem:** Delta exported TikZ for papers and slides, but no LaTeX was installed on the build
  Mac, so nobody knew it compiled. The linz notation's blank □ used `\square`, which needs
  `amssymb` — a user's plain document would have failed.
- **Action:** `scripts/check-tikz.sh` wraps every sample's drawings in a standalone document and
  compiles them with tectonic 0.15.0 in a CI job; □ became a framed empty box in core LaTeX.
- **Lesson:** an export format is only supported once something compiles it on every change.

## Telemetry in a font package

- **Problem:** CI installs failed because pnpm refused an unlisted install script — from
  `@ibm/plex-mono`, whose postinstall only sends IBM telemetry.
- **Action:** denied that script explicitly in `pnpm-workspace.yaml`; fonts need no build step.
- **Lesson:** a dependency's install script is code you run; deny by default.

## `deltac` and the git-delta clash

- **Problem:** the planned binary name `delta` is already git-delta's, common on developer
  machines.
- **Action:** renamed to `deltac` in Phase 5b, with every doc and the conformance harness updated
  in the same commit.

## Questions they'll ask

1. **"Tell me about a time you found a bug in your own spec."** — Q-76: the false regularity
   claim, found by turning spec examples into tests.
2. **"Tell me about an estimate that was wrong."** — Q-50/51: "ported" algorithms that had to be
   written; the audit caught it before the phase started.
3. **"Tell me about an outage or an infrastructure change."** — Actions locked → Cloudflare, with
   a CNAME rollback ready.
4. **"A performance problem?"** — The budget that lied about cost (`sim/cost`), the runaway
   preview (budget not propagated) or the 300-state cap.
5. **"What did you learn about dependencies?"** — The telemetry install script; and why `deltac`
   uses its own argument parsing and image protocols.
6. **"How do you handle accessibility?"** — The axe audit as a CI test across six viewports and
   both themes, and what it found in the light theme.

## Self-test

<details class="selftest"><summary>1. What was Q-76 and what became of the false example?</summary>The spec's §6.4 regularity claim was false; it became conformance case 19, which must fail with an error.</details>
<details class="selftest"><summary>2. What did the audit find about minimization?</summary>v1 had none; all four algorithms were new work.</details>
<details class="selftest"><summary>3. Why did hosting move to Cloudflare?</summary>GitHub Actions was locked on the account.</details>
<details class="selftest"><summary>4. What's the diagram cap and where?</summary>300 states, <code>MAX_DRAWN_STATES</code> in DiagramPanel.tsx.</details>
<details class="selftest"><summary>5. What fixed the runaway preview?</summary>Each sample word's budget is min(1,000, program budget), plus a regression test.</details>
<details class="selftest"><summary>6. Why did a runaway TM take minutes under a step budget, and what fixed it?</summary>Each step copied a growing tape (steps × tape length); sim/cost charges 1 + tape cells, so it stops after ~4,500 moves in 0.71 s.</details>
<details class="selftest"><summary>7. Where does the accessibility audit run, and what did it fix?</summary><code>web/e2e/a11y.spec.ts</code>, 48 axe audits in CI (six viewports, both themes); grey text raised to 4.5:1, <code>--on-navy</code>, focusable panels, button names.</details>
