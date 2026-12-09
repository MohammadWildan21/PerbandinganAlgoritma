import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { InclusionExclusionStep } from '../../algorithms/traces';

interface InclusionExclusionVisualizerProps {
  step: InclusionExclusionStep;
}

export function InclusionExclusionVisualizer({ step }: InclusionExclusionVisualizerProps) {
  const isPlus = step.sign === 1;

  return (
    <div className="space-y-5">
      {/* Live Summation Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-subtle rounded-xl p-4">
          <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Indeks Suku k
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {step.k} / {step.n}
          </div>
        </div>

        <div
          className={`glass-subtle rounded-xl border p-4 ${
            isPlus ? 'border-emerald-400/50 bg-emerald-500/10' : 'border-rose-400/50 bg-rose-500/10'
          }`}
        >
          <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Tanda (-1)^k
          </div>
          <div
            className={`mt-1 font-mono text-2xl font-extrabold ${
              isPlus ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {isPlus ? '+1 (Inklusi)' : '-1 (Eksklusi)'}
          </div>
        </div>

        <div className="glass-subtle rounded-xl p-4">
          <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Nilai Suku {step.n}!/{step.k}!
          </div>
          <div className="mt-1 truncate font-mono text-xl font-extrabold text-[var(--accent-cyan)] tabular-nums">
            {step.signedTerm}
          </div>
        </div>

        <div className="glass-subtle rounded-xl border border-[var(--border-accent)] p-4">
          <div className="text-[11px] font-semibold text-[var(--accent-cyan)] uppercase">
            Akumulasi Total
          </div>
          <motion.div
            key={step.runningTotal}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            className="mt-1 truncate font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums"
          >
            {step.runningTotal}
          </motion.div>
        </div>
      </div>

      {/* Stacked Boxes per Term k = 0..step.k */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Akumulasi Deret Inklusi-Eksklusi (k = 0 → {step.k})
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {step.n}! = {step.nFactorial}
          </span>
        </div>

        <div className="space-y-2">
          {step.history.map((row) => {
            const active = row.k === step.k;
            const plus = row.sign === 1;
            return (
              <motion.div
                key={row.k}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 font-mono text-xs ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 ring-1 ring-cyan-400/60'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel)]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[var(--accent-primary)]/20 px-2 py-1 font-bold text-[var(--accent-cyan)]">
                    k = {row.k}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-1 font-bold ${
                      plus
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-400'
                        : 'border-rose-400/50 bg-rose-500/15 text-rose-400'
                    }`}
                  >
                    {plus ? '+ Inklusi (+1)' : '- Eksklusi (-1)'}
                  </span>
                  <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]/60 px-2.5 py-1 text-[var(--text-primary)] tabular-nums">
                    {step.n}!/{row.k}! = {plus ? '+' : '-'}
                    {row.term}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
                  <span className="rounded-lg border border-cyan-400/50 bg-cyan-500/15 px-3 py-1 font-extrabold text-[var(--text-primary)] tabular-nums">
                    Total = {row.runningTotal}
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
