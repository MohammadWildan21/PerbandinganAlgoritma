import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Gauge,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  ALGORITHMS_META,
  AlgorithmId,
  derangementIterativeO1,
  formatBigInt,
} from '../algorithms/derangement';
import {
  generateBruteForceTrace,
  generateDPTableTrace,
  generateInclusionExclusionTrace,
  generateIterativeO1Trace,
  generateRecursionTrace,
  isSupportedTraceN,
} from '../algorithms/traces';
import { MathFormula } from '../components/MathFormula';
import {
  AlgorithmCodePanel,
  CodeHighlightState,
} from '../components/visualizers/AlgorithmCodePanel';
import { BruteForceVisualizer } from '../components/visualizers/BruteForceVisualizer';
import { DPTableVisualizer } from '../components/visualizers/DPTableVisualizer';
import { InclusionExclusionVisualizer } from '../components/visualizers/InclusionExclusionVisualizer';
import { IterativeO1Visualizer } from '../components/visualizers/IterativeO1Visualizer';
import { RecursionTreeVisualizer } from '../components/visualizers/RecursionTreeVisualizer';

interface AlgorithmVisualizationViewProps {
  selectedAlgo: AlgorithmId;
  onChangeAlgo: (algo: AlgorithmId) => void;
}

const TRACE_LIMITS: Record<AlgorithmId, { min: number; max: number; note: string }> = {
  'brute-force': { min: 1, max: 5, note: 'Batas visualisasi n ≤ 5 (hingga 120 permutasi).' },
  recursive: { min: 0, max: 6, note: 'Batas visualisasi pohon n ≤ 6 agar node mudah dibaca.' },
  memoization: { min: 0, max: 10, note: 'Batas visualisasi pohon & cache n ≤ 10.' },
  'iterative-table': { min: 0, max: 15, note: 'Batas visualisasi tabel DP n ≤ 15.' },
  'iterative-o1': { min: 0, max: 15, note: 'Batas visualisasi register O(1) n ≤ 15.' },
  'inclusion-exclusion': { min: 0, max: 12, note: 'Batas visualisasi deret n ≤ 12.' },
};

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 1300 },
  { label: '1x', ms: 750 },
  { label: '2x', ms: 380 },
  { label: '4x', ms: 160 },
];

export function AlgorithmVisualizationView({
  selectedAlgo,
  onChangeAlgo,
}: AlgorithmVisualizationViewProps) {
  const [n, setN] = useState<number>(4);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(750);
  const [showCode, setShowCode] = useState<boolean>(true);

  const meta = ALGORITHMS_META.find((a) => a.id === selectedAlgo) ?? ALGORITHMS_META[0];
  const limits = TRACE_LIMITS[selectedAlgo];
  const effectiveN = isSupportedTraceN(selectedAlgo, n);

  // Generate trace whenever algorithm or effectiveN changes
  const traceBundle = useMemo(() => {
    switch (selectedAlgo) {
      case 'brute-force':
        return { kind: 'brute-force' as const, data: generateBruteForceTrace(effectiveN) };
      case 'recursive':
        return { kind: 'recursive' as const, data: generateRecursionTrace(effectiveN, false) };
      case 'memoization':
        return { kind: 'memoization' as const, data: generateRecursionTrace(effectiveN, true) };
      case 'iterative-table':
        return { kind: 'iterative-table' as const, data: generateDPTableTrace(effectiveN) };
      case 'iterative-o1':
        return { kind: 'iterative-o1' as const, data: generateIterativeO1Trace(effectiveN) };
      case 'inclusion-exclusion':
        return {
          kind: 'inclusion-exclusion' as const,
          data: generateInclusionExclusionTrace(effectiveN),
        };
    }
  }, [selectedAlgo, effectiveN]);

  const totalSteps =
    traceBundle.kind === 'brute-force'
      ? traceBundle.data.steps.length
      : traceBundle.data.length;

  const clampedStep = Math.max(0, Math.min(stepIdx, Math.max(0, totalSteps - 1)));

  // Auto-reset playback when algorithm or n changes
  useEffect(() => {
    setStepIdx(0);
    setIsPlaying(false);
  }, [selectedAlgo, effectiveN]);

  // Playback timer
  useEffect(() => {
    if (!isPlaying) return;
    if (clampedStep >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev + 1 >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, clampedStep, totalSteps, speedMs]);

  const currentDescription = useMemo(() => {
    if (traceBundle.kind === 'brute-force') {
      return traceBundle.data.steps[clampedStep]?.description ?? '';
    }
    return traceBundle.data[clampedStep]?.description ?? '';
  }, [traceBundle, clampedStep]);

  const codeHighlight = useMemo<CodeHighlightState>(() => {
    if (traceBundle.kind === 'brute-force') {
      const s = traceBundle.data.steps[clampedStep];
      if (!s || effectiveN === 0) {
        return {
          activeLinesPython: [4],
          activeLinesTs: [2],
          liveVars: [{ name: 'n', value: String(effectiveN) }, { name: 'count', value: '1' }],
          hint: 'Kasus dasar n = 0 langsung mengembalikan 1.',
        };
      }
      if (s.status === 'checking') {
        return {
          activeLinesPython: [8, 9],
          activeLinesTs: [6, 7],
          liveVars: [
            { name: 'p', value: `(${s.permutation.join(', ')})` },
            { name: 'count', value: String(s.validCount) },
          ],
          hint: 'Mengiterasi setiap elemen p[i] untuk mengecek apakah ada posisi yang sama dengan nilainya.',
        };
      }
      if (s.status === 'valid') {
        return {
          activeLinesPython: [11, 12],
          activeLinesTs: [11],
          liveVars: [
            { name: 'p', value: `(${s.permutation.join(', ')})` },
            { name: 'valid', value: 'True' },
            { name: 'count', value: String(s.validCount) },
          ],
          hint: 'Semua elemen lolos syarat p[i] != i + 1, maka count ditambah 1.',
        };
      }
      return {
        activeLinesPython: [9, 10],
        activeLinesTs: [7, 8],
        liveVars: [
          { name: 'p', value: `(${s.permutation.join(', ')})` },
          { name: 'valid', value: 'False' },
          { name: 'count', value: String(s.validCount) },
        ],
        hint: 'Ditemukan titik tetap! Loop berhenti lebih awal (break) dan permutasi ditolak.',
      };
    }

    if (traceBundle.kind === 'recursive') {
      const s = traceBundle.data[clampedStep];
      const activeNode = s?.nodes.find((nd) => nd.id === s.activeNodeId);
      if (!activeNode) {
        return { activeLinesPython: [1], activeLinesTs: [1], liveVars: [], hint: 'Memulai rekursi.' };
      }
      if (activeNode.status !== 'computed') {
        return {
          activeLinesPython: activeNode.n <= 1 ? [1, 2, 4] : [1, 6, 7],
          activeLinesTs: activeNode.n <= 1 ? [1, 2, 3] : [1, 4, 5],
          liveVars: [
            { name: 'n', value: String(activeNode.n) },
            { name: 'calls', value: String(s.callCount) },
          ],
          hint:
            activeNode.n <= 1
              ? `Memasuki fungsi D(${activeNode.n}) dan mengecek kasus dasar.`
              : `Memanggil submasalah D(${activeNode.n - 1}) dan D(${activeNode.n - 2}) secara rekursif.`,
        };
      }
      if (activeNode.n === 0) {
        return {
          activeLinesPython: [2, 3],
          activeLinesTs: [2],
          liveVars: [{ name: 'n', value: '0' }, { name: 'return', value: '1' }],
          hint: 'Base case n == 0 terpenuhi, mengembalikan 1.',
        };
      }
      if (activeNode.n === 1) {
        return {
          activeLinesPython: [4, 5],
          activeLinesTs: [3],
          liveVars: [{ name: 'n', value: '1' }, { name: 'return', value: '0' }],
          hint: 'Base case n == 1 terpenuhi, mengembalikan 0.',
        };
      }
      return {
        activeLinesPython: [8],
        activeLinesTs: [6],
        liveVars: [
          { name: 'n', value: String(activeNode.n) },
          { name: 'return', value: activeNode.value ?? '...' },
          { name: 'calls', value: String(s.callCount) },
        ],
        hint: `Menggabungkan hasil (n - 1) * (d1 + d2) untuk D(${activeNode.n}) = ${activeNode.value}.`,
      };
    }

    if (traceBundle.kind === 'memoization') {
      const s = traceBundle.data[clampedStep];
      const activeNode = s?.nodes.find((nd) => nd.id === s.activeNodeId);
      if (!activeNode) {
        return { activeLinesPython: [1], activeLinesTs: [1], liveVars: [], hint: 'Memulai memoization.' };
      }
      if (activeNode.status === 'cache-hit') {
        return {
          activeLinesPython: [3, 4],
          activeLinesTs: [2, 3],
          liveVars: [
            { name: 'n', value: String(activeNode.n) },
            { name: `memo[${activeNode.n}]`, value: activeNode.value ?? '' },
            { name: 'hits', value: String(s.cacheHits) },
          ],
          hint: `Cache Hit! Nilai D(${activeNode.n}) sudah ada di memo, langsung dikembalikan tanpa rekursi.`,
        };
      }
      if (activeNode.status === 'cache-miss') {
        return {
          activeLinesPython: activeNode.n <= 1 ? [5, 6] : [7, 8, 9, 10],
          activeLinesTs: activeNode.n <= 1 ? [6, 7] : [8, 9, 10, 11],
          liveVars: [
            { name: 'n', value: String(activeNode.n) },
            { name: 'misses', value: String(s.cacheMisses) },
          ],
          hint:
            activeNode.n <= 1
              ? `Cache Miss untuk n = ${activeNode.n}. Menetapkan nilai kasus dasar.`
              : `Cache Miss untuk n = ${activeNode.n}. Menghitung D(${activeNode.n - 1}) + D(${activeNode.n - 2}).`,
        };
      }
      return {
        activeLinesPython: [12, 13],
        activeLinesTs: [14, 15],
        liveVars: [
          { name: 'n', value: String(activeNode.n) },
          { name: 'res', value: activeNode.value ?? '...' },
        ],
        hint: `Menyimpan hasil D(${activeNode.n}) = ${activeNode.value} ke memo[${activeNode.n}] lalu return.`,
      };
    }

    if (traceBundle.kind === 'iterative-table') {
      const s = traceBundle.data[clampedStep];
      const idx = s?.currentIndex ?? 0;
      if (idx === 0) {
        return {
          activeLinesPython: [3, 4],
          activeLinesTs: [3, 4],
          liveVars: [{ name: 'n', value: String(effectiveN) }, { name: 'D[0]', value: '1' }],
          hint: 'Menginisialisasi tabel DP dan mengisi base case D[0] = 1.',
        };
      }
      if (idx === 1) {
        return {
          activeLinesPython: [5],
          activeLinesTs: [5],
          liveVars: [{ name: 'D[0]', value: '1' }, { name: 'D[1]', value: '0' }],
          hint: 'Mengisi base case kedua D[1] = 0.',
        };
      }
      const isReadPhase = s.table[idx] === null;
      return {
        activeLinesPython: isReadPhase ? [6, 7] : [8],
        activeLinesTs: isReadPhase ? [6, 7] : [8],
        liveVars: [
          { name: 'i', value: String(idx) },
          { name: `D[${idx - 1}]`, value: s.table[idx - 1] ?? '—' },
          { name: `D[${idx - 2}]`, value: s.table[idx - 2] ?? '—' },
          { name: `D[${idx}]`, value: s.table[idx] ?? 'menghitung...' },
        ],
        hint: isReadPhase
          ? `Iterasi i = ${idx}: menjumlahkan D[${idx - 1}] dan D[${idx - 2}].`
          : `Menyimpan hasil (i - 1) * sum_prev ke dalam D[${idx}].`,
      };
    }

    if (traceBundle.kind === 'iterative-o1') {
      const s = traceBundle.data[clampedStep];
      if (!s) {
        return { activeLinesPython: [1], activeLinesTs: [1], liveVars: [], hint: 'Memulai iterasi.' };
      }
      if (s.phase === 'init') {
        return {
          activeLinesPython: [4],
          activeLinesTs: [4],
          liveVars: [
            { name: 'prev2', value: s.prev2 },
            { name: 'prev1', value: s.prev1 },
          ],
          hint: 'Inisialisasi awal dua variabel memori konstan: prev2 = 1 dan prev1 = 0.',
        };
      }
      if (s.phase === 'compute') {
        return {
          activeLinesPython: [5, 6],
          activeLinesTs: [5, 6],
          liveVars: [
            { name: 'i', value: String(s.i) },
            { name: 'prev2', value: s.prev2 },
            { name: 'prev1', value: s.prev1 },
            { name: 'curr', value: s.curr ?? '...' },
          ],
          hint: `Iterasi i = ${s.i}: menghitung nilai baru curr = (${s.i} - 1) * (${s.prev1} + ${s.prev2}).`,
        };
      }
      if (s.phase === 'shift') {
        return {
          activeLinesPython: [7, 8],
          activeLinesTs: [7, 8],
          liveVars: [
            { name: 'i', value: String(s.i) },
            { name: 'prev2', value: s.prev2 },
            { name: 'prev1', value: s.prev1 },
          ],
          hint: 'Menggeser dua variabel: prev2 mengambil prev1 lama, prev1 mengambil curr.',
        };
      }
      return {
        activeLinesPython: s.i <= 1 ? [2, 3] : [9],
        activeLinesTs: s.i <= 1 ? [2, 3] : [10],
        liveVars: [
          { name: 'n', value: String(effectiveN) },
          { name: 'hasil', value: s.curr ?? s.prev1 },
        ],
        hint: `Perulangan selesai, mengembalikan nilai akhir D(${effectiveN}) = ${s.curr ?? s.prev1}.`,
      };
    }

    // Inclusion-Exclusion
    const s = traceBundle.data[clampedStep];
    if (!s) {
      return { activeLinesPython: [3], activeLinesTs: [1], liveVars: [], hint: 'Memulai Inklusi-Eksklusi.' };
    }
    const isPlus = s.sign === 1;
    return {
      activeLinesPython: isPlus ? [6, 7, 8, 12] : [6, 9, 10, 12],
      activeLinesTs: isPlus ? [4, 5, 6, 10] : [4, 7, 8, 10],
      liveVars: [
        { name: 'k', value: String(s.k) },
        { name: 'term', value: s.fractionValue },
        { name: 'total', value: s.runningTotal },
      ],
      hint: isPlus
        ? `k = ${s.k} genap (Inklusi): menambahkan +${s.fractionValue} ke total (${s.runningTotal}).`
        : `k = ${s.k} ganjil (Eksklusi): mengurangkan -${s.fractionValue} dari total (${s.runningTotal}).`,
    };
  }, [traceBundle, clampedStep, effectiveN]);

  const handleNChange = (rawVal: number) => {
    if (Number.isNaN(rawVal)) return;
    const clamped = Math.max(limits.min, Math.min(limits.max, Math.round(rawVal)));
    setN(clamped);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <header className="space-y-2">
        <div className="text-xs font-semibold tracking-widest text-[var(--accent-cyan)] uppercase">
          Visualisasi Step-by-Step · 6 Algoritma
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Algorithm Visualization Studio
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Pilih salah satu dari enam algoritma, atur jumlah peserta <span className="font-mono">n</span>,
          dan kendalikan animasi langkah demi langkah untuk melihat bagaimana nilai{' '}
          <span className="font-mono">D(n)</span> dihitung.
        </p>
      </header>

      {/* 6 Algorithm Tabs */}
      <div
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
        role="tablist"
        aria-label="Pilih algoritma untuk divisualisasikan"
      >
        {ALGORITHMS_META.map((algo) => {
          const active = algo.id === selectedAlgo;
          return (
            <button
              key={algo.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                onChangeAlgo(algo.id);
                const nextLimits = TRACE_LIMITS[algo.id];
                if (n < nextLimits.min) setN(nextLimits.min);
                if (n > nextLimits.max) setN(nextLimits.max);
              }}
              className={`rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? 'border-[var(--border-accent)] bg-gradient-to-br from-[var(--accent-primary)]/22 to-[var(--accent-cyan)]/10 shadow-lg'
                  : 'glass-panel hover:border-[var(--border-accent)]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[var(--accent-cyan)]">
                  {algo.code}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {algo.timeComplexity}
                </span>
              </div>
              <div className="mt-1 font-display text-xs font-bold text-[var(--text-primary)] sm:text-sm">
                {algo.shortName}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Algorithm Info + Controls Bar */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="grid gap-5 lg:grid-cols-12 lg:items-center">
          {/* Algorithm Metadata & Formula */}
          <div className="space-y-2 lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono font-bold text-[var(--accent-cyan)]">
                Algoritma {meta.code}
              </span>
              <span>·</span>
              <span className="font-mono">Waktu: {meta.timeComplexity}</span>
              <span>·</span>
              <span className="font-mono">Ruang: {meta.spaceComplexity}</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              {meta.name}
            </h2>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">{meta.summary}</p>
            <div className="glass-subtle inline-block rounded-xl px-3.5 py-2">
              <MathFormula latex={meta.formulaLatex} />
            </div>
          </div>

          {/* Controls: n Slider + Input + Speed + Play/Step/Reset */}
          <div className="glass-subtle space-y-4 rounded-2xl p-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex-1 min-w-[180px]">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <label htmlFor="algo-n-slider" className="font-semibold text-[var(--text-primary)]">
                    Nilai n ({limits.min}–{limits.max})
                  </label>
                  <span className="font-mono text-[var(--accent-cyan)]">
                    D({effectiveN}) = {formatBigInt(derangementIterativeO1(effectiveN))}
                  </span>
                </div>
                <input
                  id="algo-n-slider"
                  type="range"
                  min={limits.min}
                  max={limits.max}
                  value={effectiveN}
                  onChange={(e) => handleNChange(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>

              <div className="w-20">
                <label htmlFor="algo-n-input" className="sr-only">
                  Input angka n
                </label>
                <input
                  id="algo-n-input"
                  type="number"
                  min={limits.min}
                  max={limits.max}
                  value={effectiveN}
                  onChange={(e) => handleNChange(Number(e.target.value))}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-center font-mono text-sm font-bold text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
                />
              </div>
            </div>

            <div className="text-[11px] text-[var(--text-muted)]">{limits.note}</div>

            {/* Playback Buttons & Speed */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-cyan)] px-4 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-[1.02]"
                  aria-label={isPlaying ? 'Pause animasi' : 'Play animasi'}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Play</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((prev) => Math.max(0, prev - 1));
                  }}
                  disabled={clampedStep <= 0}
                  className="glass-panel inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
                  aria-label="Previous Step"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx((prev) => Math.min(totalSteps - 1, prev + 1));
                  }}
                  disabled={clampedStep >= totalSteps - 1}
                  className="glass-panel inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)] disabled:opacity-40"
                  aria-label="Next Step"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIdx(0);
                  }}
                  className="glass-panel inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  aria-label="Reset visualisasi"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Speed Selector */}
              <div className="flex items-center gap-1.5">
                <Gauge className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="text-[11px] text-[var(--text-muted)]">Speed:</span>
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSpeedMs(opt.ms)}
                    className={`rounded-lg px-2 py-1 font-mono text-[11px] font-bold transition-colors ${
                      speedMs === opt.ms
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                    aria-label={`Kecepatan ${opt.label}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Step Scrubber */}
            <div className="space-y-1">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>
                  Langkah {clampedStep + 1} dari {totalSteps}
                </span>
                <span>{Math.round(((clampedStep + 1) / Math.max(1, totalSteps)) * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={Math.max(0, totalSteps - 1)}
                value={clampedStep}
                onChange={(e) => {
                  setIsPlaying(false);
                  setStepIdx(Number(e.target.value));
                }}
                aria-label="Scrubber langkah animasi"
                className="lab-slider w-full"
              />
            </div>
          </div>
        </div>

        {/* Live Step Narration + Code Panel Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-primary)]/10 px-4 py-3">
          <div className="text-sm font-medium text-[var(--text-primary)]">
            <span className="mr-2 font-mono text-xs font-bold text-[var(--accent-cyan)]">
              [Langkah {clampedStep + 1}]
            </span>
            {currentDescription}
          </div>

          <button
            type="button"
            onClick={() => setShowCode((prev) => !prev)}
            className="glass-panel inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--border-accent)]"
          >
            <Code2 className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
            <span>{showCode ? 'Sembunyikan Kode' : 'Tampilkan Kode'}</span>
          </button>
        </div>

        {/* Active Visualizer Canvas + Live Code Tracer */}
        <div className={showCode ? 'grid items-start gap-6 xl:grid-cols-12' : ''}>
          <div className={showCode ? 'min-w-0 xl:col-span-7' : 'min-w-0'}>
            {traceBundle.kind === 'brute-force' && (
              <BruteForceVisualizer
                step={traceBundle.data.steps[clampedStep]}
                allSteps={traceBundle.data.steps}
                currentStepIndex={clampedStep}
                n={effectiveN}
                totalPermutations={traceBundle.data.totalPermutations}
                truncated={traceBundle.data.truncated}
              />
            )}

            {traceBundle.kind === 'recursive' && (
              <RecursionTreeVisualizer
                step={traceBundle.data[clampedStep]}
                useMemoization={false}
              />
            )}

            {traceBundle.kind === 'memoization' && (
              <RecursionTreeVisualizer
                step={traceBundle.data[clampedStep]}
                useMemoization={true}
              />
            )}

            {traceBundle.kind === 'iterative-table' && (
              <DPTableVisualizer
                step={traceBundle.data[clampedStep]}
                allSteps={traceBundle.data}
                currentStepIndex={clampedStep}
              />
            )}

            {traceBundle.kind === 'iterative-o1' && (
              <IterativeO1Visualizer
                step={traceBundle.data[clampedStep]}
                allSteps={traceBundle.data}
                currentStepIndex={clampedStep}
              />
            )}

            {traceBundle.kind === 'inclusion-exclusion' && (
              <InclusionExclusionVisualizer step={traceBundle.data[clampedStep]} />
            )}
          </div>

          {showCode && (
            <div className="min-w-0 xl:sticky xl:top-6 xl:col-span-5">
              <AlgorithmCodePanel algoId={selectedAlgo} highlight={codeHighlight} />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
