import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { DPTableStep } from '../../algorithms/traces';

interface DPTableVisualizerProps {
  step: DPTableStep;
  allSteps: DPTableStep[];
  currentStepIndex: number;
}

export function DPTableVisualizer({
  step,
  allSteps,
  currentStepIndex,
}: DPTableVisualizerProps) {
  // Collect stacked computation boxes completed/active up to currentStepIndex
  const stackedRows = allSteps.slice(0, currentStepIndex + 1).filter((s, idx) => {
    // Keep base cases and either the final write of D[i] or the currently active read step
    if (s.currentIndex === 0 || s.currentIndex === 1) return true;
    if (idx === currentStepIndex) return true;
    return s.currentIndex !== null && s.table[s.currentIndex] !== null;
  });

  return (
    <div className="space-y-5">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-cyan-400 bg-cyan-500/30" />
          Sel Target D[i]
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-purple-400 bg-purple-500/25" />
          D[i-1] (Sumber)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-blue-400 bg-blue-500/25" />
          D[i-2] (Sumber)
        </span>
      </div>

      {/* Horizontal DP Array Boxes */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
          Susunan Kotak Array DP (D[0 .. {step.table.length - 1}])
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
          {step.table.map((val, idx) => {
            const isCurrent = step.currentIndex === idx;
            const isDep1 = step.depIndex1 === idx;
            const isDep2 = step.depIndex2 === idx;

            let cardClass = 'border-[var(--border-subtle)] bg-[var(--bg-panel)]';
            let roleLabel = 'Siap';

            if (isCurrent) {
              cardClass = 'border-cyan-400 bg-cyan-500/20 ring-1 ring-cyan-400/80';
              roleLabel = val === null ? 'Dihitung' : 'Hasil D[i]';
            } else if (isDep1) {
              cardClass = 'border-purple-400 bg-purple-500/20';
              roleLabel = 'D[i-1]';
            } else if (isDep2) {
              cardClass = 'border-blue-400 bg-blue-500/20';
              roleLabel = 'D[i-2]';
            } else if (val !== null) {
              roleLabel = 'Terisi';
            } else {
              roleLabel = 'Kosong';
            }

            return (
              <motion.div
                key={idx}
                layout
                initial={{ scale: 0.97 }}
                animate={{ scale: isCurrent ? 1.03 : 1 }}
                transition={{ duration: 0.2 }}
                className={`rounded-xl border p-3 transition-colors ${cardClass}`}
              >
                <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                  <span>D[{idx}]</span>
                  <span className="text-[10px] font-semibold text-[var(--accent-cyan)]">
                    {roleLabel}
                  </span>
                </div>
                <div className="mt-2 truncate font-mono text-base font-extrabold text-[var(--text-primary)] tabular-nums">
                  {val !== null ? val : '—'}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Stacked Iteration Computation Boxes */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Alur Kotak Bersusun Pengisian Tabel DP
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {stackedRows.length} tahap tervisualisasi
          </span>
        </div>

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {stackedRows.map((s) => {
            const idx = s.currentIndex ?? 0;
            const isActive = s.stepIndex === step.stepIndex;
            const targetVal = s.table[idx];
            const hasDeps = s.depIndex1 !== null && s.depIndex2 !== null;

            return (
              <motion.div
                key={s.stepIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
                  isActive
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/60'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel)]'
                }`}
              >
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded-lg bg-[var(--accent-primary)]/20 px-2 py-1 font-bold text-[var(--accent-cyan)]">
                    i = {idx}
                  </span>

                  {hasDeps ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]/60 px-2 py-1 text-[var(--text-secondary)]">
                        ({idx} - 1)
                      </span>
                      <span>×</span>
                      <span className="rounded-md border border-purple-400/60 bg-purple-500/15 px-2 py-1 text-purple-300 dark:text-purple-200">
                        D[{s.depIndex1}]={s.table[s.depIndex1!]}
                      </span>
                      <span>+</span>
                      <span className="rounded-md border border-blue-400/60 bg-blue-500/15 px-2 py-1 text-blue-300 dark:text-blue-200">
                        D[{s.depIndex2}]={s.table[s.depIndex2!]}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[var(--text-secondary)]">Kasus Dasar</span>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono text-xs">
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
                  <span className="rounded-lg border border-cyan-400/60 bg-cyan-500/18 px-3 py-1 font-extrabold text-[var(--text-primary)] tabular-nums">
                    D[{idx}] = {targetVal ?? '...'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
