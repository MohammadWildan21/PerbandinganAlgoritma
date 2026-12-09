import { useState } from 'react';
import { Check, Code2, Copy, Play } from 'lucide-react';
import { AlgorithmId } from '../../algorithms/derangement';

export type CodeLanguage = 'python' | 'typescript';
export type CodeId = AlgorithmId | 'secret-santa';

interface CodeDefinition {
  title: string;
  python: string[];
  typescript: string[];
}

export const ALGORITHM_CODE_MAP: Record<CodeId, CodeDefinition> = {
  'brute-force': {
    title: 'Brute Force Permutasi',
    python: [
      'from itertools import permutations',
      '',
      'def derangement_bruteforce(n):',
      '    if n == 0: return 1',
      '    count = 0',
      '    for p in permutations(range(1, n + 1)):',
      '        valid = True',
      '        for i in range(n):',
      '            if p[i] == i + 1:',
      '                valid = False; break',
      '        if valid:',
      '            count += 1',
      '    return count',
    ],
    typescript: [
      'function derangementBruteForce(n: number): number {',
      '  if (n === 0) return 1;',
      '  let count = 0;',
      '  for (const p of generatePermutations(n)) {',
      '    let valid = true;',
      '    for (let i = 0; i < n; i++) {',
      '      if (p[i] === i + 1) {',
      '        valid = false; break;',
      '      }',
      '    }',
      '    if (valid) count++;',
      '  }',
      '  return count;',
      '}',
    ],
  },
  recursive: {
    title: 'Rekursif Murni (Naive)',
    python: [
      'def derangement_rec(n):',
      '    if n == 0:',
      '        return 1',
      '    if n == 1:',
      '        return 0',
      '    d1 = derangement_rec(n - 1)',
      '    d2 = derangement_rec(n - 2)',
      '    return (n - 1) * (d1 + d2)',
    ],
    typescript: [
      'function derangementRec(n: number): number {',
      '  if (n === 0) return 1;',
      '  if (n === 1) return 0;',
      '  const d1 = derangementRec(n - 1);',
      '  const d2 = derangementRec(n - 2);',
      '  return (n - 1) * (d1 + d2);',
      '}',
    ],
  },
  memoization: {
    title: 'Rekursif dengan Memoization',
    python: [
      'def derangement_memo(n, memo=None):',
      '    if memo is None: memo = {}',
      '    if n in memo:',
      '        return memo[n]        # Cache Hit!',
      '    if n == 0: res = 1',
      '    elif n == 1: res = 0',
      '    else:',
      '        res = (n - 1) * (',
      '            derangement_memo(n - 1, memo) +',
      '            derangement_memo(n - 2, memo)',
      '        )',
      '    memo[n] = res             # Simpan Cache',
      '    return res',
    ],
    typescript: [
      'function derangementMemo(n: number, memo = new Map()): number {',
      '  if (memo.has(n)) {',
      '    return memo.get(n)!; // Cache Hit!',
      '  }',
      '  let res: number;',
      '  if (n === 0) res = 1;',
      '  else if (n === 1) res = 0;',
      '  else {',
      '    res = (n - 1) * (',
      '      derangementMemo(n - 1, memo) +',
      '      derangementMemo(n - 2, memo)',
      '    );',
      '  }',
      '  memo.set(n, res);      // Simpan Cache',
      '  return res;',
      '}',
    ],
  },
  'iterative-table': {
    title: 'Iteratif dengan Tabel DP',
    python: [
      'def derangement_dp_table(n):',
      '    if n == 0: return 1',
      '    D = [0] * (n + 1)',
      '    D[0] = 1',
      '    D[1] = 0',
      '    for i in range(2, n + 1):',
      '        sum_prev = D[i - 1] + D[i - 2]',
      '        D[i] = (i - 1) * sum_prev',
      '    return D[n]',
    ],
    typescript: [
      'function derangementDPTable(n: number): number {',
      '  if (n === 0) return 1;',
      '  const D = new Array(n + 1).fill(0);',
      '  D[0] = 1;',
      '  D[1] = 0;',
      '  for (let i = 2; i <= n; i++) {',
      '    const sumPrev = D[i - 1] + D[i - 2];',
      '    D[i] = (i - 1) * sumPrev;',
      '  }',
      '  return D[n];',
      '}',
    ],
  },
  'iterative-o1': {
    title: 'Iteratif Dua Variabel O(1)',
    python: [
      'def derangement_o1(n):',
      '    if n == 0: return 1',
      '    if n == 1: return 0',
      '    prev2, prev1 = 1, 0',
      '    for i in range(2, n + 1):',
      '        curr = (i - 1) * (prev1 + prev2)',
      '        prev2 = prev1',
      '        prev1 = curr',
      '    return prev1',
    ],
    typescript: [
      'function derangementO1(n: number): number {',
      '  if (n === 0) return 1;',
      '  if (n === 1) return 0;',
      '  let prev2 = 1, prev1 = 0;',
      '  for (let i = 2; i <= n; i++) {',
      '    const curr = (i - 1) * (prev1 + prev2);',
      '    prev2 = prev1;',
      '    prev1 = curr;',
      '  }',
      '  return prev1;',
      '}',
    ],
  },
  'inclusion-exclusion': {
    title: 'Inklusi-Eksklusi Eksak',
    python: [
      'import math',
      '',
      'def derangement_incl_excl(n):',
      '    total = 0',
      '    term = math.factorial(n)',
      '    for k in range(n + 1):',
      '        if k % 2 == 0:',
      '            total += term   # Inklusi (+)',
      '        else:',
      '            total -= term   # Eksklusi (-)',
      '        if k < n:',
      '            term //= (k + 1)',
      '    return total',
    ],
    typescript: [
      'function derangementInclExcl(n: number): number {',
      '  let total = 0;',
      '  let term = factorial(n);',
      '  for (let k = 0; k <= n; k++) {',
      '    if (k % 2 === 0) {',
      '      total += term;       // Inklusi (+)',
      '    } else {',
      '      total -= term;       // Eksklusi (-)',
      '    }',
      '    if (k < n) term = Math.floor(term / (k + 1));',
      '  }',
      '  return total;',
      '}',
    ],
  },
  'secret-santa': {
    title: 'Undian Secret Santa (Rejection Sampling)',
    python: [
      'import random',
      '',
      'def undian_secret_santa(peserta):',
      '    n = len(peserta)',
      '    if n < 2:',
      '        raise ValueError("Minimal 2 peserta")',
      '    percobaan = 0',
      '    while True:',
      '        percobaan += 1',
      '        penerima = peserta[:]',
      '        random.shuffle(penerima)',
      '        cocok = all(',
      '            peserta[i] != penerima[i] for i in range(n)',
      '        )',
      '        if cocok:',
      '            return dict(zip(peserta, penerima)), percobaan',
    ],
    typescript: [
      'function undianSecretSanta(peserta: string[]) {',
      '  const n = peserta.length;',
      '  if (n < 2) throw new Error("Minimal 2 peserta");',
      '  let percobaan = 0;',
      '  while (true) {',
      '    percobaan++;',
      '    const penerima = shuffleCopy(peserta);',
      '    const cocok = peserta.every(',
      '      (p, i) => p !== penerima[i]',
      '    );',
      '    if (cocok) {',
      '      return { hasil: zip(peserta, penerima), percobaan };',
      '    }',
      '  }',
      '}',
    ],
  },
};

export interface CodeHighlightState {
  activeLinesPython: number[]; // 1-indexed line numbers
  activeLinesTs: number[]; // 1-indexed line numbers
  liveVars: Array<{ name: string; value: string }>;
  hint: string;
}

interface AlgorithmCodePanelProps {
  algoId: CodeId;
  highlight: CodeHighlightState;
}

export function AlgorithmCodePanel({ algoId, highlight }: AlgorithmCodePanelProps) {
  const [lang, setLang] = useState<CodeLanguage>('python');
  const [copied, setCopied] = useState(false);

  const def = ALGORITHM_CODE_MAP[algoId];
  const lines = lang === 'python' ? def.python : def.typescript;
  const activeLines = lang === 'python' ? highlight.activeLinesPython : highlight.activeLinesTs;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  return (
    <aside
      className="glass-subtle flex min-w-0 max-w-full flex-col space-y-3 rounded-2xl border border-[var(--border-accent)]/60 p-4"
      aria-label="Kode sumber algoritma yang sedang berjalan"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-4.5 w-4.5 text-[var(--accent-cyan)]" aria-hidden="true" />
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Trace Eksekusi Kode
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setLang('python')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                lang === 'python'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Python
            </button>
            <button
              type="button"
              onClick={() => setLang('typescript')}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                lang === 'typescript'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              TypeScript
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="glass-panel inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            aria-label="Salin kode algoritma"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Variables Strip */}
      {highlight.liveVars.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {highlight.liveVars.map((v) => (
            <div
              key={v.name}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-[11px]"
            >
              <span className="text-[var(--text-muted)]">{v.name} = </span>
              <strong className="text-[var(--accent-cyan)] tabular-nums">{v.value}</strong>
            </div>
          ))}
        </div>
      )}

      {/* Code Lines with Live Execution Highlighter */}
      <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]/85 py-2.5 font-mono text-xs leading-6">
        {lines.map((lineText, idx) => {
          const lineNumber = idx + 1;
          const isActive = activeLines.includes(lineNumber);

          return (
            <div
              key={lineNumber}
              className={`flex items-center gap-2 px-3 transition-colors duration-150 ${
                isActive
                  ? 'border-l-2 border-[var(--accent-cyan)] bg-gradient-to-r from-[var(--accent-cyan)]/22 via-[var(--accent-primary)]/14 to-transparent text-[var(--text-primary)] font-semibold'
                  : 'border-l-2 border-transparent text-[var(--text-secondary)]'
              }`}
            >
              <span className="flex w-7 shrink-0 items-center justify-end gap-1 text-[10px] text-[var(--text-muted)] select-none tabular-nums">
                {isActive && (
                  <Play
                    className="h-2.5 w-2.5 fill-[var(--accent-cyan)] text-[var(--accent-cyan)]"
                    aria-hidden="true"
                  />
                )}
                <span>{lineNumber}</span>
              </span>
              <pre className="m-0 whitespace-pre font-mono">{lineText || ' '}</pre>
            </div>
          );
        })}
      </div>

      {/* Active Line Explanation */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
        <span className="font-bold text-[var(--accent-cyan)]">Baris aktif: </span>
        {highlight.hint}
      </div>
    </aside>
  );
}
