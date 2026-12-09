import { AlertTriangle, CheckCircle2, Search, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { BruteForceStep } from '../../algorithms/traces';

interface BruteForceVisualizerProps {
  step: BruteForceStep;
  allSteps: BruteForceStep[];
  currentStepIndex: number;
  n: number;
  totalPermutations: number;
  truncated: boolean;
}

const SAMPLE_PARTICIPANTS = ['Alice', 'Budi', 'Citra', 'Dina', 'Eko'];

export function BruteForceVisualizer({
  step,
  allSteps,
  currentStepIndex,
  n,
  totalPermutations,
  truncated,
}: BruteForceVisualizerProps) {
  // Build stacked permutation rows up to the current step:
  // Group checking + final (valid/invalid) per permutation index so each permutation is a clean stacked row of boxes
  const stackedRows: Array<{
    permNumber: number;
    permutation: number[];
    status: 'checking' | 'valid' | 'invalid';
    fixedIndices: number[];
    isCurrent: boolean;
  }> = [];

  for (let i = 0; i <= currentStepIndex; i++) {
    const s = allSteps[i];
    if (!s) continue;
    const isLast = i === currentStepIndex;
    if (s.status === 'checking') {
      // Only push a checking row if it hasn't been resolved yet in a later step <= currentStepIndex
      const nextStep = i + 1 <= currentStepIndex ? allSteps[i + 1] : null;
      if (!nextStep || nextStep.status === 'checking') {
        stackedRows.push({
          permNumber: stackedRows.length + 1,
          permutation: s.permutation,
          status: 'checking',
          fixedIndices: [],
          isCurrent: isLast,
        });
      }
    } else {
      stackedRows.push({
        permNumber: stackedRows.length + 1,
        permutation: s.permutation,
        status: s.status,
        fixedIndices: s.fixedIndices,
        isCurrent: isLast,
      });
    }
  }

  return (
    <div className="space-y-5">
      {/* Live Counters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-subtle rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
            Total Permutasi
          </div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {totalPermutations}
          </div>
        </div>
        <div className="glass-subtle rounded-xl p-3.5">
          <div className="text-[11px] font-semibold text-amber-400 uppercase">Sudah Diperiksa</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-[var(--text-primary)] tabular-nums">
            {step.checkedCount}
          </div>
        </div>
        <div className="glass-subtle rounded-xl border-emerald-500/30 p-3.5">
          <div className="text-[11px] font-semibold text-emerald-400 uppercase">Valid</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-emerald-400 tabular-nums">
            {step.validCount}
          </div>
        </div>
        <div className="glass-subtle rounded-xl border-rose-500/30 p-3.5">
          <div className="text-[11px] font-semibold text-rose-400 uppercase">Tidak Valid</div>
          <div className="mt-1 font-mono text-2xl font-extrabold text-rose-400 tabular-nums">
            {step.invalidCount}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-amber-400 bg-amber-500/25" />
          Kotak Sedang Diperiksa
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-emerald-400 bg-emerald-500/25" />
          Derangement Valid (Semua π(i) ≠ i)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-rose-400 bg-rose-500/25" />
          Titik Tetap (π(i) = i, Gagal)
        </span>
      </div>

      {/* Stacked Permutation Boxes */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Permutasi (Langkah demi Langkah)
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {stackedRows.length} dari {totalPermutations} permutasi dibangkitkan
          </span>
        </div>

        {n === 0 ? (
          <div className="glass-panel rounded-xl p-4 text-center text-sm text-[var(--text-secondary)]">
            Himpunan kosong tidak memiliki elemen titik tetap, sehingga D(0) = 1.
          </div>
        ) : (
          <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
            {stackedRows.map((row) => {
              const rowBorder =
                row.status === 'checking'
                  ? 'border-amber-400/70 bg-amber-500/12'
                  : row.status === 'valid'
                    ? 'border-emerald-400/55 bg-emerald-500/10'
                    : 'border-rose-400/45 bg-rose-500/8';

              const StatusIcon =
                row.status === 'checking'
                  ? Search
                  : row.status === 'valid'
                    ? CheckCircle2
                    : XCircle;

              return (
                <motion.div
                  key={`perm-row-${row.permNumber}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={`rounded-xl border p-3 transition-all ${rowBorder} ${
                    row.isCurrent ? 'ring-2 ring-[var(--accent-cyan)]/70 shadow-lg' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Row Index & Status */}
                    <div className="flex w-36 shrink-0 items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-panel)] font-mono text-xs font-bold text-[var(--text-primary)]">
                        #{row.permNumber}
                      </span>
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <StatusIcon
                          className={`h-4 w-4 shrink-0 ${
                            row.status === 'checking'
                              ? 'text-amber-400'
                              : row.status === 'valid'
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            row.status === 'checking'
                              ? 'text-amber-300 dark:text-amber-200'
                              : row.status === 'valid'
                                ? 'text-emerald-400'
                                : 'text-rose-400'
                          }
                        >
                          {row.status === 'checking'
                            ? 'Cek...'
                            : row.status === 'valid'
                              ? 'Valid'
                              : 'Gagal'}
                        </span>
                      </div>
                    </div>

                    {/* Stacked Element Boxes inside the Row */}
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      {row.permutation.map((assignedNum, slotIdx) => {
                        const giverName = SAMPLE_PARTICIPANTS[slotIdx] ?? `P${slotIdx + 1}`;
                        const receiverName =
                          SAMPLE_PARTICIPANTS[assignedNum - 1] ?? `P${assignedNum}`;
                        const isFixed = assignedNum === slotIdx + 1;

                        let boxStyle = 'border-[var(--border-subtle)] bg-[var(--bg-panel)]';
                        if (row.status === 'checking') {
                          boxStyle = isFixed
                            ? 'border-amber-400 bg-amber-500/20'
                            : 'border-amber-400/50 bg-[var(--bg-panel)]';
                        } else if (row.status === 'valid') {
                          boxStyle = 'border-emerald-400/60 bg-emerald-500/15';
                        } else if (isFixed) {
                          boxStyle = 'border-rose-400 bg-rose-500/22 ring-1 ring-rose-400';
                        }

                        return (
                          <div
                            key={slotIdx}
                            className={`min-w-[92px] flex-1 rounded-lg border px-2.5 py-2 ${boxStyle}`}
                          >
                            <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                              <span>Pos {slotIdx + 1}</span>
                              <span
                                className={`font-bold ${
                                  isFixed ? 'text-rose-400' : 'text-emerald-400'
                                }`}
                              >
                                {isFixed ? `${slotIdx + 1}=${assignedNum}` : `→${assignedNum}`}
                              </span>
                            </div>
                            <div className="mt-1 truncate text-xs font-semibold text-[var(--text-primary)]">
                              {giverName}{' '}
                              <span className="text-[var(--text-muted)]">→</span>{' '}
                              <span
                                className={
                                  isFixed && row.status !== 'valid'
                                    ? 'text-rose-400 font-bold'
                                    : 'text-[var(--accent-cyan)] font-bold'
                                }
                              >
                                {receiverName}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {truncated && (
          <div className="flex items-center gap-2 pt-1 text-xs text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Trace dibatasi hingga 120 permutasi pertama agar animasi tetap lancar.</span>
          </div>
        )}
      </div>
    </div>
  );
}
