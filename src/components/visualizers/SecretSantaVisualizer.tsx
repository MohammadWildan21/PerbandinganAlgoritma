import { ArrowRight, CheckCircle2, Search, Shuffle, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { SecretSantaTraceStep } from '../../algorithms/traces';

interface SecretSantaVisualizerProps {
  step: SecretSantaTraceStep;
  theoreticalProb: number;
}

export function SecretSantaVisualizer({ step, theoreticalProb }: SecretSantaVisualizerProps) {
  const n = step.participants.length;

  const statusLabel =
    step.phase === 'init'
      ? 'Inisialisasi'
      : step.phase === 'shuffle'
        ? 'Mengocok'
        : step.phase === 'check-element'
          ? `Cek Indeks [${step.checkIndex}]`
          : step.phase === 'reject'
            ? 'Ditolak (Ulang)'
            : 'Valid & Diterima';

  const statusColor =
    step.phase === 'accept'
      ? 'text-emerald-400'
      : step.phase === 'reject'
        ? 'text-rose-400'
        : step.phase === 'check-element'
          ? 'text-[var(--accent-cyan)]'
          : 'text-amber-400';

  return (
    <div className="space-y-5">
      {/* Live Execution Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-subtle rounded-xl p-3">
          <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Percobaan Aktif
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[var(--accent-cyan)] tabular-nums">
            #{step.attemptNumber}
          </div>
        </div>
        <div className="glass-subtle rounded-xl p-3">
          <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Fase Eksekusi
          </div>
          <div className={`mt-1 text-sm font-bold ${statusColor}`}>{statusLabel}</div>
        </div>
        <div className="glass-subtle rounded-xl p-3">
          <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Lolos / Cek
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-emerald-400 tabular-nums">
            {step.passedIndices.length}/{n}
          </div>
        </div>
        <div className="glass-subtle rounded-xl p-3">
          <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
            Peluang Lolos
          </div>
          <div className="mt-1 font-mono text-xl font-extrabold text-[var(--accent-secondary)] tabular-nums">
            {(theoreticalProb * 100).toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Stacked Active Array Comparison Boxes: peserta[i] vs penerima[i] */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Susunan Kotak Pasangan Aktif — <span className="font-mono">peserta[i] ≠ penerima[i]</span>
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded border border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/25" />
              Sedang Dicek
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded border border-emerald-400 bg-emerald-500/25" />
              Aman (≠)
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded border border-rose-400 bg-rose-500/25" />
              Bentrok (=)
            </span>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {step.participants.map((giver, idx) => {
            const receiver = step.receivers[idx];
            const isCurrentlyChecking = step.phase === 'check-element' && step.checkIndex === idx;
            const isFixed = step.fixedPointIndices.includes(idx);
            const isPassed = step.passedIndices.includes(idx);

            let boxClass = 'border-[var(--border-subtle)] bg-[var(--bg-panel)]';
            let badgeText = receiver ? 'Menunggu cek' : 'Belum diacak';
            let badgeClass = 'text-[var(--text-muted)]';

            if (isFixed) {
              boxClass = 'border-rose-400 bg-rose-500/18 ring-2 ring-rose-400/60';
              badgeText = `${giver} == ${receiver} (Gagal)`;
              badgeClass = 'text-rose-400';
            } else if (isCurrentlyChecking) {
              boxClass = 'border-[var(--accent-cyan)] bg-[var(--accent-cyan)]/14 ring-2 ring-[var(--accent-cyan)]/70';
              badgeText = `${giver} ≠ ${receiver} (Cek)`;
              badgeClass = 'text-[var(--accent-cyan)]';
            } else if (isPassed || step.phase === 'accept') {
              boxClass = 'border-emerald-400/60 bg-emerald-500/12';
              badgeText = 'Lolos (≠)';
              badgeClass = 'text-emerald-400';
            } else if (step.phase === 'shuffle') {
              boxClass = 'border-amber-400/50 bg-amber-500/10';
              badgeText = 'Hasil acakan baru';
              badgeClass = 'text-amber-400';
            }

            return (
              <motion.div
                key={`slot-${idx}`}
                layout
                transition={{ duration: 0.16 }}
                className={`rounded-xl border px-3.5 py-2.5 ${boxClass}`}
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>Indeks i = {idx}</span>
                  <span className={`font-bold ${badgeClass}`}>{badgeText}</span>
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-semibold text-[var(--text-primary)]">{giver}</span>
                  <ArrowRight
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isFixed
                        ? 'text-rose-400'
                        : isPassed || step.phase === 'accept'
                          ? 'text-emerald-400'
                          : 'text-[var(--text-muted)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      className={`truncate font-mono font-bold ${
                        !receiver
                          ? 'text-[var(--text-muted)]'
                          : isFixed
                            ? 'text-rose-400'
                            : isPassed || step.phase === 'accept'
                              ? 'text-emerald-400'
                              : 'text-[var(--accent-cyan)]'
                      }`}
                    >
                      {receiver ?? '???'}
                    </span>
                    {isFixed ? (
                      <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
                    ) : isPassed || step.phase === 'accept' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    ) : null}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Stacked History Boxes: Tumpukan Kotak Percobaan #1, #2, ... */}
      <div className="glass-subtle rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Tumpukan Kotak Percobaan (Rejection Sampling Stack)
          </h3>
          <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
            {step.attemptHistoryRows.length} / {step.totalAttemptsNeeded} percobaan tercatat
          </span>
        </div>

        {step.attemptHistoryRows.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 text-center text-xs text-[var(--text-muted)]">
            Belum ada pengacakan. Klik <strong>Next</strong> atau <strong>Play</strong> untuk memulai{' '}
            <span className="font-mono">while True</span>.
          </div>
        ) : (
          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {step.attemptHistoryRows.map((row, rowIdx) => {
              const isCurrent = rowIdx === step.attemptHistoryRows.length - 1;
              const borderClass =
                row.status === 'accepted'
                  ? 'border-emerald-400/60 bg-emerald-500/12'
                  : row.status === 'rejected'
                    ? 'border-rose-400/50 bg-rose-500/10'
                    : row.status === 'checking'
                      ? 'border-[var(--accent-cyan)]/60 bg-[var(--accent-cyan)]/10'
                      : 'border-amber-400/50 bg-amber-500/10';

              const RowIcon =
                row.status === 'accepted'
                  ? CheckCircle2
                  : row.status === 'rejected'
                    ? XCircle
                    : row.status === 'checking'
                      ? Search
                      : Shuffle;

              return (
                <motion.div
                  key={`santa-attempt-row-${row.attemptNumber}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className={`rounded-xl border p-3 ${borderClass} ${
                    isCurrent ? 'ring-2 ring-[var(--accent-cyan)]/70' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex w-36 shrink-0 items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-panel)] font-mono text-xs font-bold text-[var(--text-primary)]">
                        #{row.attemptNumber}
                      </span>
                      <div className="flex items-center gap-1 text-xs font-bold">
                        <RowIcon
                          className={`h-3.5 w-3.5 shrink-0 ${
                            row.status === 'accepted'
                              ? 'text-emerald-400'
                              : row.status === 'rejected'
                                ? 'text-rose-400'
                                : row.status === 'checking'
                                  ? 'text-[var(--accent-cyan)]'
                                  : 'text-amber-400'
                          }`}
                        />
                        <span
                          className={
                            row.status === 'accepted'
                              ? 'text-emerald-400'
                              : row.status === 'rejected'
                                ? 'text-rose-400'
                                : row.status === 'checking'
                                  ? 'text-[var(--accent-cyan)]'
                                  : 'text-amber-400'
                          }
                        >
                          {row.status === 'accepted'
                            ? 'Diterima'
                            : row.status === 'rejected'
                              ? 'Ditolak'
                              : row.status === 'checking'
                                ? 'Dicek...'
                                : 'Acak...'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-wrap gap-1.5">
                      {step.participants.map((giver, idx) => {
                        const recv = row.receivers[idx];
                        const fixed = row.fixedPointIndices.includes(idx);
                        const checked = idx < row.checkedCount;
                        return (
                          <div
                            key={idx}
                            className={`rounded-lg border px-2 py-1 font-mono text-[11px] ${
                              fixed
                                ? 'border-rose-400 bg-rose-500/20 text-rose-300 font-bold'
                                : row.status === 'accepted' || checked
                                  ? 'border-emerald-400/50 bg-emerald-500/12 text-[var(--text-primary)]'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-secondary)]'
                            }`}
                          >
                            {giver}→{recv}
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
      </div>
    </div>
  );
}
