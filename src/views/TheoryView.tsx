import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Gift, Percent, Sigma, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { derangementIterativeO1, factorial, theoreticalProbability } from '../algorithms/derangement';
import { MathFormula } from '../components/MathFormula';

interface PermCase {
  id: string;
  tuple: [number, number, number];
  receivers: [string, string, string];
  isDerangement: boolean;
  fixedPoints: number[];
}

const NAMES = ['Alice', 'Budi', 'Citra'] as const;

const N3_CASES: PermCase[] = [
  {
    id: '2-3-1',
    tuple: [2, 3, 1],
    receivers: ['Budi', 'Citra', 'Alice'],
    isDerangement: true,
    fixedPoints: [],
  },
  {
    id: '3-1-2',
    tuple: [3, 1, 2],
    receivers: ['Citra', 'Alice', 'Budi'],
    isDerangement: true,
    fixedPoints: [],
  },
  {
    id: '1-2-3',
    tuple: [1, 2, 3],
    receivers: ['Alice', 'Budi', 'Citra'],
    isDerangement: false,
    fixedPoints: [0, 1, 2],
  },
  {
    id: '1-3-2',
    tuple: [1, 3, 2],
    receivers: ['Alice', 'Citra', 'Budi'],
    isDerangement: false,
    fixedPoints: [0],
  },
  {
    id: '2-1-3',
    tuple: [2, 1, 3],
    receivers: ['Budi', 'Alice', 'Citra'],
    isDerangement: false,
    fixedPoints: [2],
  },
  {
    id: '3-2-1',
    tuple: [3, 2, 1],
    receivers: ['Citra', 'Budi', 'Alice'],
    isDerangement: false,
    fixedPoints: [1],
  },
];

export function TheoryView() {
  const [selectedPermId, setSelectedPermId] = useState<string>('2-3-1');
  const selectedCase = N3_CASES.find((c) => c.id === selectedPermId) ?? N3_CASES[0];

  return (
    <div className="space-y-8">
      {/* Header */}
      <header className="space-y-2">
        <div className="text-xs font-semibold tracking-widest text-[var(--accent-cyan)] uppercase">
          Teori Kombinatorika · Konsep Matematis
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Theory &amp; Concept of Derangement
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Memahami landasan matematis di balik pertukaran kado Secret Santa, mulai dari permutasi,
          relasi rekurensi subfaktorial <span className="font-mono">D(n)</span>, prinsip
          inklusi-eksklusi, hingga limit peluangnya menuju konstanta Euler{' '}
          <span className="font-mono">1/e</span>.
        </p>
      </header>

      {/* Core Concept Cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        <article className="glass-panel rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              1. Pengertian Derangement
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Dalam kombinatorika, <strong>derangement</strong> (dilambangkan{' '}
            <MathFormula latex="D(n)" /> atau <MathFormula latex="!n" />) adalah permutasi dari{' '}
            <MathFormula latex="n" /> elemen sedemikian hingga tidak ada satu pun elemen yang berada
            pada posisi aslinya.
          </p>
          <div className="glass-subtle mt-4 rounded-xl p-3 text-center">
            <MathFormula latex="\forall i \in \{1, 2, \dots, n\},\quad \pi(i) \neq i" displayMode />
          </div>
        </article>

        <article className="glass-panel rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <Sigma className="h-5 w-5 text-[var(--accent-cyan)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              2. Konsep Permutasi
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Permutasi adalah penyusunan ulang urutan elemen dalam himpunan. Untuk{' '}
            <MathFormula latex="n" /> peserta berbeda, total seluruh permutasi yang mungkin adalah{' '}
            <MathFormula latex="n!" />. Sebagian besar permutasi memiliki minimal satu elemen di
            posisi tetap (<em>fixed point</em>).
          </p>
          <div className="glass-subtle mt-4 rounded-xl p-3 text-center">
            <MathFormula latex="|S_n| = n! = n \times (n-1) \times \dots \times 1" displayMode />
          </div>
        </article>

        <article className="glass-panel rounded-2xl p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <Gift className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              3. Masalah Secret Santa
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Dalam acara tukar kado Secret Santa dengan <MathFormula latex="n" /> orang, setiap
            peserta menjadi pemberi sekaligus penerima tepat satu hadiah. Undian dinyatakan sah
            hanya jika susunan penerima membentuk sebuah <strong>derangement</strong>—tidak ada
            peserta yang mengundi namanya sendiri.
          </p>
          <div className="glass-subtle mt-4 rounded-xl p-3 text-xs text-[var(--text-muted)]">
            Jika <MathFormula latex="n = 3" />, dari <MathFormula latex="3! = 6" /> permutasi, hanya{' '}
            <strong className="text-[var(--accent-cyan)]">2 susunan</strong> yang valid.
          </div>
        </article>
      </div>

      {/* Mathematical Formulas: Recurrence, Inclusion-Exclusion & Probability */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            4. Relasi Rekurensi &amp; Kasus Dasar
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Misalkan orang pertama memberi kado kepada orang ke-<MathFormula latex="k" /> (ada{' '}
            <MathFormula latex="n-1" /> pilihan). Ada dua skenario: jika orang ke-
            <MathFormula latex="k" /> membalas memberi ke orang pertama (sisa{' '}
            <MathFormula latex="D(n-2)" /> cara), atau tidak (setara menyusun{' '}
            <MathFormula latex="D(n-1)" /> cara).
          </p>
          <div className="glass-subtle rounded-xl p-4">
            <MathFormula latex="D(n) = (n - 1) \times \big[D(n - 1) + D(n - 2)\big]" displayMode />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-subtle rounded-xl p-3 text-center">
              <div className="text-xs text-[var(--text-muted)]">Base Case 0</div>
              <MathFormula latex="D(0) = 1" displayMode />
            </div>
            <div className="glass-subtle rounded-xl p-3 text-center">
              <div className="text-xs text-[var(--text-muted)]">Base Case 1</div>
              <MathFormula latex="D(1) = 0" displayMode />
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            5. Rumus Inklusi-Eksklusi &amp; Peluang Derangement
          </h2>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Dengan mengurangkan himpunan permutasi yang memiliki minimal <MathFormula latex="k" />{' '}
            titik tetap secara bergantian tanda, diperoleh rumus tertutup berikut:
          </p>
          <div className="glass-subtle rounded-xl p-4">
            <MathFormula latex="D(n) = n! \times \sum_{k=0}^{n} \frac{(-1)^k}{k!}" displayMode />
          </div>
          <div className="glass-subtle flex items-center justify-between gap-4 rounded-xl p-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-cyan)]">
                <Percent className="h-4 w-4" aria-hidden="true" />
                <span>Peluang Derangement</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Saat <MathFormula latex="n \ge 5" />, peluang cepat konvergen menuju konstanta{' '}
                <MathFormula latex="1/e \approx 36.79\%" />.
              </p>
            </div>
            <div className="shrink-0">
              <MathFormula latex="\lim_{n \to \infty} \frac{D(n)}{n!} = \frac{1}{e}" displayMode />
            </div>
          </div>
        </section>
      </div>

      {/* Interactive n = 3 Explorer */}
      <section className="glass-panel animated-gradient-border rounded-3xl p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Ilustrasi Interaktif untuk n = 3
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Klik permutasi di bawah—khususnya dua derangement valid{' '}
              <span className="font-mono font-bold text-[var(--accent-cyan)]">(2, 3, 1)</span> dan{' '}
              <span className="font-mono font-bold text-[var(--accent-cyan)]">(3, 1, 2)</span>
              —untuk melihat visualisasi perpindahan peserta.
            </p>
          </div>
          <div className="glass-subtle rounded-xl px-4 py-2 font-mono text-xs text-[var(--text-secondary)]">
            D(3) = {derangementIterativeO1(3).toString()} dari 3! = {factorial(3).toString()} ·
            Peluang {(theoreticalProbability(3) * 100).toFixed(2)}%
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Permutations Picker */}
          <div className="space-y-3 lg:col-span-5">
            <div className="text-xs font-semibold tracking-wider text-[var(--accent-cyan)] uppercase">
              2 Kemungkinan Derangement Valid
            </div>
            <div className="grid grid-cols-2 gap-3">
              {N3_CASES.filter((c) => c.isDerangement).map((item) => {
                const active = selectedPermId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPermId(item.id)}
                    className={`rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? 'border-emerald-400 bg-emerald-500/15 shadow-lg shadow-emerald-500/15'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-emerald-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-bold text-[var(--text-primary)]">
                        ({item.tuple.join(', ')})
                      </span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    </div>
                    <div className="mt-1 text-xs text-emerald-400">Derangement Valid</div>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              4 Permutasi Tidak Valid (Pembanding)
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {N3_CASES.filter((c) => !c.isDerangement).map((item) => {
                const active = selectedPermId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPermId(item.id)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      active
                        ? 'border-rose-400 bg-rose-500/15'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] hover:border-rose-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-[var(--text-primary)]">
                        ({item.tuple.join(', ')})
                      </span>
                      <XCircle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                    </div>
                    <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      {item.fixedPoints.length} titik tetap
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Transfer Visualization */}
          <div className="glass-subtle rounded-2xl p-5 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="font-display text-base font-bold text-[var(--text-primary)]">
                Permutasi Dipilih: ({selectedCase.tuple.join(', ')})
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                  selectedCase.isDerangement ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {selectedCase.isDerangement ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Derangement Valid
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" /> Ada Titik Tetap
                  </>
                )}
              </span>
            </div>

            <div className="space-y-3">
              {NAMES.map((giver, idx) => {
                const targetNumber = selectedCase.tuple[idx];
                const receiver = selectedCase.receivers[idx];
                const isFixed = targetNumber === idx + 1;
                return (
                  <motion.div
                    key={`${selectedCase.id}-${idx}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: idx * 0.06 }}
                    className={`grid grid-cols-11 items-center gap-2 rounded-xl border p-3 ${
                      isFixed
                        ? 'border-rose-500/50 bg-rose-500/12'
                        : 'border-emerald-500/35 bg-emerald-500/10'
                    }`}
                  >
                    <div className="col-span-4 flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-primary)]/20 font-mono text-xs font-bold text-[var(--accent-primary)]">
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {giver}
                      </span>
                    </div>

                    <div className="col-span-3 flex flex-col items-center">
                      <ArrowRight
                        className={`h-4 w-4 ${isFixed ? 'text-rose-400' : 'text-emerald-400'}`}
                        aria-hidden="true"
                      />
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        π({idx + 1}) = {targetNumber}
                      </span>
                    </div>

                    <div className="col-span-4 flex items-center justify-end gap-2">
                      <span className="text-sm font-bold text-[var(--text-primary)]">
                        {receiver}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--bg-panel)] font-mono text-xs font-bold text-[var(--accent-cyan)]">
                        {targetNumber}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedCase.isDerangement
                ? `Seluruh peserta (${NAMES.join(', ')}) menerima kado dari orang lain. Tidak ada kondisi π(i) = i.`
                : `Permutasi ini gagal menjadi derangement karena ${selectedCase.fixedPoints
                    .map((idx) => `${NAMES[idx]} (posisi ${idx + 1})`)
                    .join(', ')} mendapatkan namanya sendiri.`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
