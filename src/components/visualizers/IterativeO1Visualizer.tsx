import { ArrowRight, Cpu } from 'lucide-react';
import { motion } from 'motion/react';
import { IterativeO1Step } from '../../algorithms/traces';

interface IterativeO1VisualizerProps {
  step: IterativeO1Step;
  allSteps: IterativeO1Step[];
  currentStepIndex: number;
}

export function IterativeO1Visualizer({
  step,
  allSteps,
  currentStepIndex,
}: IterativeO1VisualizerProps) {
  const isComputing = step.phase === 'compute';
  const isShifting = step.phase === 'shift' || step.phase === 'done';

  const visibleSteps = allSteps.slice(0, currentStepIndex + 1);

  return (
    <div className="space-y-5">
      {/* Memory Register Banner */}
      <div className="glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-accent)] p-4">
        <div>
          <div className="text-[11px] font-semibold tracking-wider text-[var(--accent-cyan)] uppercase">
            Operasi Register O(1) · Iterasi i = {step.i}
          </div>
          <div className="mt-1 font-mono text-base font-bold text-[var(--text-primary)]">
            {step.formulaText}
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-3 py-2 text-xs font-semibold text-emerald-300 dark:text-emerald-200">
          <Cpu className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span>Hanya 3 variabel di RAM (Ruang Konstan O(1))</span>
        </div>
      </div>

      {/* Active Variable Registers (Large Current State) */}
      <div className="grid items-center gap-4 md:grid-cols-5">
        <motion.div
          key={`prev2-${step.prev2}`}
          initial={{ y: -6, opacity: 0.7 }}
          animate={{ y: 0, opacity: 1 }}
          className={`rounded-2xl border p-4 md:col-span-1 ${
            isShifting
              ? 'border-blue-400 bg-blue-500/18'
              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
          }`}
        >
          <div className="font-mono text-xs font-bold text-blue-400">prev2</div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">D(i - 2)</div>
          <div className="mt-2 truncate font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {step.prev2}
          </div>
        </motion.div>

        <div className="hidden justify-center md:flex">
          <ArrowRight
            className={`h-6 w-6 ${isShifting ? 'text-blue-400' : 'text-[var(--text-muted)]'}`}
            aria-hidden="true"
          />
        </div>

        <motion.div
          key={`prev1-${step.prev1}`}
          initial={{ y: -6, opacity: 0.7 }}
          animate={{ y: 0, opacity: 1 }}
          className={`rounded-2xl border p-4 md:col-span-1 ${
            isShifting
              ? 'border-purple-400 bg-purple-500/18'
              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
          }`}
        >
          <div className="font-mono text-xs font-bold text-purple-400">prev1</div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">D(i - 1)</div>
          <div className="mt-2 truncate font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {step.prev1}
          </div>
        </motion.div>

        <div className="hidden justify-center md:flex">
          <ArrowRight
            className={`h-6 w-6 ${isComputing ? 'text-cyan-400' : 'text-[var(--text-muted)]'}`}
            aria-hidden="true"
          />
        </div>

        <motion.div
          key={`curr-${step.curr ?? 'none'}`}
          initial={{ scale: 0.96, opacity: 0.7 }}
          animate={{ scale: isComputing ? 1.03 : 1, opacity: 1 }}
          className={`rounded-2xl border p-4 md:col-span-1 ${
            isComputing
              ? 'border-cyan-400 bg-cyan-500/20 ring-1 ring-cyan-400'
              : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
          }`}
        >
          <div className="font-mono text-xs font-bold text-cyan-400">curr</div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">D(i) Baru</div>
          <div className="mt-2 truncate font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {step.curr ?? '—'}
          </div>
        </motion.div>
      </div>

      {/* Stacked Sliding-Window History Rows */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Pergeseran Variabel (Langkah 1 → {visibleSteps.length})
          </h3>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            prev2 ← prev1, prev1 ← curr
          </span>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {visibleSteps.map((s) => {
            const isCurrent = s.stepIndex === step.stepIndex;
            const phaseLabel =
              s.phase === 'init'
                ? 'Inisialisasi'
                : s.phase === 'compute'
                  ? 'Hitung curr'
                  : s.phase === 'shift'
                    ? 'Geser Register'
                    : 'Hasil Akhir';

            return (
              <motion.div
                key={s.stepIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`grid items-center gap-2 rounded-xl border px-3.5 py-2.5 sm:grid-cols-12 ${
                  isCurrent
                    ? 'border-cyan-400 bg-cyan-500/14 ring-1 ring-cyan-400/60'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel)]'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs sm:col-span-3">
                  <span className="rounded-md bg-[var(--accent-primary)]/20 px-2 py-0.5 font-bold text-[var(--accent-cyan)]">
                    i={s.i}
                  </span>
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                    {phaseLabel}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono text-xs sm:col-span-9">
                  <div className="rounded-lg border border-blue-400/45 bg-blue-500/12 px-2.5 py-1.5">
                    <span className="text-[10px] text-blue-400">prev2: </span>
                    <strong className="text-[var(--text-primary)] tabular-nums">{s.prev2}</strong>
                  </div>
                  <div className="rounded-lg border border-purple-400/45 bg-purple-500/12 px-2.5 py-1.5">
                    <span className="text-[10px] text-purple-400">prev1: </span>
                    <strong className="text-[var(--text-primary)] tabular-nums">{s.prev1}</strong>
                  </div>
                  <div className="rounded-lg border border-cyan-400/45 bg-cyan-500/12 px-2.5 py-1.5">
                    <span className="text-[10px] text-cyan-400">curr: </span>
                    <strong className="text-[var(--text-primary)] tabular-nums">
                      {s.curr ?? '—'}
                    </strong>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
