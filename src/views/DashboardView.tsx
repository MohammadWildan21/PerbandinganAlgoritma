import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gift,
  Layers,
  Play,
  RotateCw,
  Sigma,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ALGORITHMS_META, derangementIterativeO1, formatBigInt } from '../algorithms/derangement';
import { MathFormula } from '../components/MathFormula';
import { PageId } from '../components/Navigation';

interface DashboardViewProps {
  onNavigate: (page: PageId) => void;
  onSelectAlgorithmAndGo: (algoId: string) => void;
}

interface DemoCycle {
  id: string;
  label: string;
  perm: [string, string, string];
  isValid: boolean;
  note: string;
}

const PARTICIPANTS = ['Alice', 'Budi', 'Citra'] as const;

const DEMO_CYCLES: DemoCycle[] = [
  {
    id: 'cycle-1',
    label: 'Derangement Valid (2, 3, 1)',
    perm: ['Budi', 'Citra', 'Alice'],
    isValid: true,
    note: 'Tidak ada peserta yang mendapat namanya sendiri (titik tetap = 0).',
  },
  {
    id: 'cycle-2',
    label: 'Derangement Valid (3, 1, 2)',
    perm: ['Citra', 'Alice', 'Budi'],
    isValid: true,
    note: 'Permutasi siklik kedua untuk n = 3 yang sepenuhnya bebas titik tetap.',
  },
  {
    id: 'invalid-sample',
    label: 'Bukan Derangement (1, 3, 2)',
    perm: ['Alice', 'Citra', 'Budi'],
    isValid: false,
    note: 'Alice mendapat namanya sendiri (π(1) = 1), sehingga gagal syarat Secret Santa.',
  },
];

export function DashboardView({ onNavigate, onSelectAlgorithmAndGo }: DashboardViewProps) {
  const [cycleIndex, setCycleIndex] = useState(0);
  const [activeEdge, setActiveEdge] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  const activeDemo = DEMO_CYCLES[cycleIndex];

  useEffect(() => {
    if (!autoCycle) return;
    const timer = window.setInterval(() => {
      setActiveEdge((prev) => {
        if (prev < 2) return prev + 1;
        setCycleIndex((c) => (c + 1) % 2); // Alternate between the two valid derangements automatically
        return 0;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [autoCycle]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="glass-panel animated-gradient-border relative overflow-hidden rounded-3xl p-6 sm:p-9 lg:p-10">
        <div className="grid items-center gap-8 xl:grid-cols-12">
          {/* Hero Copy & CTAs */}
          <div className="space-y-5 xl:col-span-7">
            <div className="text-xs font-semibold tracking-widest text-[var(--accent-cyan)] uppercase">
              DERANGEMENT LAB · Interactive Algorithm Visualization Platform
            </div>

            <h1 className="font-display text-3xl leading-[1.08] font-extrabold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              DERANGEMENT{' '}
              <span className="bg-gradient-to-r from-[var(--accent-primary)] via-[var(--accent-cyan)] to-[var(--accent-secondary)] bg-clip-text text-transparent">
                ALGORITHM VISUALIZER
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Explore how recursive, dynamic programming, iterative, and brute force algorithms
              solve the Derangement problem.
            </p>

            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)]">
              Laboratorium interaktif ini membedah permasalahan kombinatorial{' '}
              <strong className="font-semibold text-[var(--text-primary)]">Secret Santa</strong>
              —menghitung berapa banyak cara menyusun hadiah sehingga tidak satu pun peserta
              mendapatkan namanya sendiri.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('visualization')}
                className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-cyan)] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02] hover:shadow-cyan-400/30 active:scale-[0.99]"
              >
                <Cpu className="h-4.5 w-4.5" aria-hidden="true" />
                <span>Explore Algorithms</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('simulation')}
                className="glass-subtle inline-flex items-center gap-2.5 rounded-xl border border-[var(--border-accent)] px-6 py-3.5 text-sm font-bold text-[var(--text-primary)] transition-all hover:bg-[var(--accent-primary)]/15"
              >
                <Gift className="h-4.5 w-4.5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <span>Start Simulation</span>
              </button>
            </div>
          </div>

          {/* Interactive Secret Santa Permutation Stage */}
          <div className="glass-subtle rounded-2xl border border-[var(--border-subtle)] p-5 xl:col-span-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  Visualisasi Permutasi Secret Santa (n = 3)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">{activeDemo.label}</p>
              </div>
              <button
                type="button"
                onClick={() => setAutoCycle((prev) => !prev)}
                className="glass-panel inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                aria-label={autoCycle ? 'Jeda animasi otomatis' : 'Jalankan animasi otomatis'}
              >
                {autoCycle ? (
                  <>
                    <RotateCw className="h-3.5 w-3.5 animate-spin text-[var(--accent-cyan)]" />
                    <span>Auto</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    <span>Manual</span>
                  </>
                )}
              </button>
            </div>

            {/* Mapping Cards */}
            <div className="space-y-2.5">
              {PARTICIPANTS.map((giver, idx) => {
                const receiver = activeDemo.perm[idx];
                const isFixedPoint = giver === receiver;
                const isHighlighted = activeEdge === idx;
                return (
                  <motion.div
                    key={`${activeDemo.id}-${giver}`}
                    initial={{ opacity: 0.7, x: -6 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      scale: isHighlighted ? 1.015 : 1,
                    }}
                    transition={{ duration: 0.25 }}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 transition-colors ${
                      isFixedPoint
                        ? 'border-rose-500/50 bg-rose-500/12'
                        : isHighlighted
                          ? 'border-[var(--accent-cyan)]/60 bg-[var(--accent-cyan)]/10'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-panel)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-primary)]/20 font-mono text-xs font-bold text-[var(--accent-primary)]">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {giver}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                      <ArrowRight
                        className={`h-4 w-4 ${
                          isFixedPoint
                            ? 'text-rose-400'
                            : isHighlighted
                              ? 'text-[var(--accent-cyan)]'
                              : 'text-[var(--text-muted)]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`font-display text-sm font-bold ${
                          isFixedPoint ? 'text-rose-400' : 'text-[var(--accent-cyan)]'
                        }`}
                      >
                        {receiver}
                      </span>
                      {isFixedPoint ? (
                        <XCircle className="h-4 w-4 text-rose-400" aria-label="Titik tetap" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-label="Valid" />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Validation Status Banner */}
            <div
              className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed ${
                activeDemo.isValid
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 dark:text-emerald-200'
                  : 'border-rose-500/35 bg-rose-500/10 text-rose-300 dark:text-rose-200'
              }`}
            >
              {activeDemo.isValid ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              )}
              <span className="text-[var(--text-primary)]">{activeDemo.note}</span>
            </div>

            {/* Demo Selector Buttons */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {DEMO_CYCLES.map((demo, idx) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => {
                    setAutoCycle(false);
                    setCycleIndex(idx);
                    setActiveEdge(0);
                  }}
                  className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-all ${
                    cycleIndex === idx
                      ? 'border-[var(--border-accent)] bg-[var(--accent-primary)]/20 text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {idx === 0 ? '(2, 3, 1)' : idx === 1 ? '(3, 1, 2)' : 'Invalid (1,3,2)'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4 Required Stat Cards */}
      <section aria-label="Statistik Utama Derangement">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="glass-panel rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Total Algorithms
              </span>
              <Layers className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
            </div>
            <div className="font-mono text-3xl font-extrabold text-[var(--text-primary)] tabular-nums">
              6
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Brute Force, Rekursif, Memoization, DP Tabel, Iteratif O(1), Inklusi-Eksklusi
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Mathematical Recurrence
              </span>
              <Sigma className="h-4.5 w-4.5 text-[var(--accent-cyan)]" aria-hidden="true" />
            </div>
            <div className="text-sm font-bold text-[var(--text-primary)]">
              <MathFormula latex="D(n) = (n-1)[D(n-1)+D(n-2)]" />
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Relasi rekurensi inti untuk menghitung jumlah derangement.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Base Cases
              </span>
              <Sparkles className="h-4.5 w-4.5 text-[var(--accent-secondary)]" aria-hidden="true" />
            </div>
            <div className="font-mono text-lg font-bold text-[var(--text-primary)]">
              D(0) = 1, D(1) = 0
            </div>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Himpunan kosong memiliki 1 susunan; 1 peserta mustahil menghindari dirinya sendiri.
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5 transition-transform hover:-translate-y-0.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Probability Limit
              </span>
              <Gift className="h-4.5 w-4.5 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="font-mono text-2xl font-extrabold text-[var(--accent-cyan)] tabular-nums">
              1/e ≈ 36.79%
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Peluang undian acak langsung valid konvergen cepat ke 0.367879.
            </p>
          </div>
        </div>
      </section>

      {/* Quick Algorithm Matrix */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Katalog 6 Algoritma Derangement
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Klik salah satu algoritma untuk langsung membuka visualisasi langkah demi langkah.
            </p>
          </div>
          <div className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            Contoh D(10) = {formatBigInt(derangementIterativeO1(10))} · D(20) ={' '}
            {formatBigInt(derangementIterativeO1(20))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {ALGORITHMS_META.map((algo) => (
            <button
              key={algo.id}
              type="button"
              onClick={() => onSelectAlgorithmAndGo(algo.id)}
              className="glass-panel group flex flex-col justify-between rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--border-accent)]"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold tracking-wider text-[var(--accent-cyan)] uppercase">
                    Algoritma {algo.code}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    Waktu {algo.timeComplexity} · Ruang {algo.spaceComplexity}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-cyan)]">
                  {algo.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {algo.summary}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold text-[var(--accent-primary)]">
                <span>Buka Visualisasi</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
