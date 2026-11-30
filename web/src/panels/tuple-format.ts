// The formal tuple in the book's notation, as TeX for KaTeX and as plain text for screen readers.
import type { MachineView } from '../engine/api';

/** The engine's tuple for a machine with a tape, in the notation profile's book order
 * (SEMANTICS §10.6, `notation/tuple`). `accept-reject`: (Q, Σ, Γ, δ, q₀, q_accept, q_reject);
 * `blank-final`: (Q, Σ, Γ, δ, q₀, b, F). Absent or null for machines without a tape. */
export interface TapeTuple {
  form: 'accept-reject' | 'blank-final';
  gamma: string[];
  blank: string;
  accept: string[];
  reject: string | null;
}

/** A machine view as the engine sends it to the Pad (the generated type has no `tuple`). */
export type TupleMachine = MachineView & { tuple?: TapeTuple | null };

const TEX_SPECIAL = /[\\{}$&#^_%~]/g;

function texText(s: string): string {
  return `\\text{${s.replace(TEX_SPECIAL, (c) => (c === '\\' ? '\\textbackslash{}' : `\\${c}`))}}`;
}

/** A state or object name as the book typesets it: q1 → q₁, {q1,q2} → {q₁, q₂}, qstart → q_start. */
export function texName(name: string): string {
  const sub = /^([A-Za-z])(\d+)$/.exec(name);
  if (sub) return `${sub[1]}_{${sub[2]}}`;
  if (name === 'qstart' || name === 'qaccept') return `q_{\\text{${name.slice(1)}}}`;
  if (name === '∅') return '\\emptyset';
  if (name.length > 2 && name.startsWith('{') && name.endsWith('}')) {
    const inner = name.slice(1, -1).trim();
    if (inner === '') return '\\emptyset';
    return `\\{${inner.split(',').map((p) => texName(p.trim())).join(', ')}\\}`;
  }
  if (/^[A-Za-z]$/.test(name)) return name;
  return texText(name);
}

/** An alphabet symbol: ε (or a profile's λ) and the blank □ as maths symbols, the rest upright. */
export function texSymbol(s: string): string {
  if (s === 'ε') return '\\varepsilon';
  if (s === 'λ') return '\\lambda';
  if (s === '□') return '\\Box';
  if (s === '⊔') return '\\sqcup';
  return texText(s);
}

/** A set in TeX: \{a, b\}, or ∅ when empty. */
export function texSet(items: readonly string[], each: (s: string) => string = texName): string {
  return items.length === 0 ? '\\emptyset' : `\\{${items.map(each).join(', ')}\\}`;
}

/** A set in plain text, the way the book writes it: {q1, q2, q3}. */
export function formatSet(items: readonly string[]): string {
  return items.length === 0 ? '∅' : `{${items.join(', ')}}`;
}

export interface TupleLine {
  /** KaTeX source. */
  tex: string;
  /** The same line as plain text (accessible name, tests). */
  text: string;
}

export interface Tuple {
  header: TupleLine;
  states: TupleLine;
  sigma: TupleLine;
  /** The tape alphabet, for machines with a tape. */
  gamma: TupleLine | null;
  start: TupleLine;
  accept: TupleLine;
  /** The items after δ, each a line and the words that follow it ("is the start state, and"). */
  tail: { line: TupleLine; words: string }[];
  /** Where the definition comes from. */
  definition: string;
}

/** The parts of the formal tuple, phrased as in Example 1.7 (DFA), 1.38 (NFA) or Def 1.64 (GNFA),
 * and for a machine with a tape in the order the engine chose for the notation profile. */
export function tupleOf(name: string, m: TupleMachine): Tuple {
  const names = m.states.map((s) => s.name);
  const start = m.states.find((s) => s.start)?.name ?? '?';
  const accept = m.states.filter((s) => s.accept).map((s) => s.name);
  const sigma = { tex: `\\Sigma = ${texSet(m.sigma, texSymbol)}`, text: `Σ = ${formatSet(m.sigma)}` };
  const states = { tex: `Q = ${texSet(names)}`, text: `Q = ${formatSet(names)}` };
  const startLine = { tex: texName(start), text: start };
  const startItem = { line: startLine, words: 'is the start state, and' };
  const finalSet = { tex: `F = ${texSet(accept)}`, text: `F = ${formatSet(accept)}` };
  if (m.kind === 'gnfa') {
    const accepting = accept[0] ?? '?';
    const acceptLine = { tex: texName(accepting), text: accepting };
    return {
      header: {
        tex: `${texName(name)} = (Q, \\Sigma, \\delta, ${texName(start)}, ${texName(accepting)})`,
        text: `${name} = (Q, Σ, δ, ${start}, ${accepting})`,
      },
      states,
      sigma,
      gamma: null,
      start: startLine,
      accept: acceptLine,
      tail: [startItem, { line: acceptLine, words: 'is the accept state.' }],
      definition: 'the gnfa model (labels regex; special-form)',
    };
  }
  const t = m.tuple;
  if (t) {
    const gamma = { tex: `\\Gamma = ${texSet(t.gamma, texSymbol)}`, text: `Γ = ${formatSet(t.gamma)}` };
    const definition = `the ${m.kind} model`;
    if (t.form === 'accept-reject') {
      const acc = t.accept[0] ?? '?';
      const rej = t.reject ?? '?';
      const accLine = { tex: texName(acc), text: acc };
      const rejLine = { tex: texName(rej), text: rej };
      return {
        header: {
          tex: `${texName(name)} = (Q, \\Sigma, \\Gamma, \\delta, ${texName(start)}, ${texName(acc)}, ${texName(rej)})`,
          text: `${name} = (Q, Σ, Γ, δ, ${start}, ${acc}, ${rej})`,
        },
        states,
        sigma,
        gamma,
        start: startLine,
        accept: accLine,
        tail: [startItem, { line: accLine, words: 'is the accept state, and' }, { line: rejLine, words: 'is the reject state.' }],
        definition,
      };
    }
    const blank = { tex: texSymbol(t.blank), text: t.blank };
    return {
      header: {
        tex: `${texName(name)} = (Q, \\Sigma, \\Gamma, \\delta, ${texName(start)}, ${blank.tex}, F)`,
        text: `${name} = (Q, Σ, Γ, δ, ${start}, ${t.blank}, F)`,
      },
      states,
      sigma,
      gamma,
      start: startLine,
      accept: finalSet,
      tail: [
        { line: startLine, words: 'is the start state,' },
        { line: blank, words: 'is the blank symbol, and' },
        { line: finalSet, words: 'is the set of final states.' },
      ],
      definition,
    };
  }
  return {
    header: {
      tex: `${texName(name)} = (Q, \\Sigma, \\delta, ${texName(start)}, F)`,
      text: `${name} = (Q, Σ, δ, ${start}, F)`,
    },
    states,
    sigma,
    gamma: null,
    start: startLine,
    accept: finalSet,
    tail: [startItem, { line: finalSet, words: '.' }],
    definition: `the ${m.kind} model`,
  };
}

/**
 * A regular expression as the book typesets it: ∪ as \cup, star and plus as superscripts on the
 * atom or parenthesized group before them, ε and ∅ as math symbols (Definition 1.52, p. 65).
 * The input is the engine's printed form (minimal parentheses, `<name>` for long symbols).
 */
export function regexToTex(r: string): string {
  const out: string[] = [];
  // Where each open group starts in `out`, and where the last complete atom starts.
  const groups: number[] = [];
  let atom = -1;
  const chars = [...r];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i] ?? '';
    if (c === '(') {
      groups.push(out.length);
      out.push('(');
      atom = -1;
    } else if (c === ')') {
      out.push(')');
      atom = groups.pop() ?? 0;
    } else if (c === '+' && chars[i - 1] === ' ') {
      // Under a notation profile where + is union (hmu, linz), the engine prints it spaced: a + b.
      out.push(' + ');
      atom = -1;
    } else if (c === '*' || c === '+' || c === '⁺') {
      if (atom < 0) {
        out.push(texText(c));
        continue;
      }
      // Wrap the whole atom so stacked stars stay valid TeX: {{a}^{*}}^{*}.
      const base = out.splice(atom).join('');
      out.push(`{${base}}^{${c === '*' ? '*' : '+'}}`);
    } else if (c === '∪') {
      out.push(' \\cup ');
      atom = -1;
    } else if (c === '∘') {
      out.push(' \\circ ');
      atom = -1;
    } else if (c === ' ') {
      continue;
    } else {
      atom = out.length;
      if (c === 'ε') out.push('\\varepsilon');
      else if (c === 'λ') out.push('\\lambda');
      else if (c === '∅') out.push('\\emptyset');
      else if (c === '<') {
        const end = chars.indexOf('>', i);
        const name = end < 0 ? chars.slice(i).join('') : chars.slice(i, end + 1).join('');
        out.push(texText(name));
        i = end < 0 ? chars.length : end;
      } else out.push(texText(c));
    }
  }
  return out.join('');
}

/** `R = (ab ∪ a)*`, typeset; the accessible name keeps the plain form. */
export function regexLine(name: string, regex: string): TupleLine {
  return { tex: `${texName(name)} = ${regexToTex(regex)}`, text: `${name} = ${regex}` };
}
