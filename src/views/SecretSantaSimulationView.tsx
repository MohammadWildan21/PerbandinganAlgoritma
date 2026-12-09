import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Dice5,
  Gauge,
  Gift,
  Pause,
  Percent,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  INV_E,
  MonteCarloResult,
  NOTEBOOK_LARGE_BENCHMARKS,
  NOTEBOOK_SMALL_BENCHMARKS,
  SecretSantaResult,
  benchmarkAtN,
  formatBigInt,
  runMonteCarloSimulation,
  runSecretSantaRejectionSampling,
  theoreticalProbability,
} from '../algorithms/derangement';
import { generateSecretSantaTrace } from '../algorithms/traces';
import {
  AlgorithmCodePanel,
  CodeHighlightState,
} from '../components/visualizers/AlgorithmCodePanel';
import { SecretSantaVisualizer } from '../components/visualizers/SecretSantaVisualizer';

const DEFAULT_PARTICIPANTS = ['Alice', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fajar'];
const EXTRA_NAMES = ['Gita', 'Hadi', 'Indah', 'Joko', 'Kiki', 'Lina', 'Maya', 'Naufal'];

const SPEED_OPTIONS = [
  { label: '0.5x', ms: 1200 },
  { label: '1x', ms: 680 },
  { label: '2x', ms: 340 },
  { label: '4x', ms: 150 },
];

export function SecretSantaSimulationView() {
  const [participants, setParticipants] = useState<string[]>(DEFAULT_PARTICIPANTS);
  const [newName, setNewName] = useState('');
  const [result, setResult] = useState<SecretSantaResult>(() =>
    runSecretSantaRejectionSampling(DEFAULT_PARTICIPANTS)
  );

  // Step-by-step playback state (matching AlgorithmVisualizationView)
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speedMs, setSpeedMs] = useState<number>(680);
  const [showCode, setShowCode] = useState<boolean>(true);
  const [showParticipantsEditor, setShowParticipantsEditor] = useState<boolean>(false);

  // Monte Carlo state
  const [mcN, setMcN] = useState<number>(6);
  const [mcTrials, setMcTrials] = useState<number>(5000);
  const [mcResult, setMcResult] = useState<MonteCarloResult>(() =>
    runMonteCarloSimulation(6, 5000)
  );

  // Comparison state (Secret Santa vs Recursive & Iterative)
  const [cmpN, setCmpN] = useState<number>(15);
  const [cmpMode, setCmpMode] = useState<'live' | 'notebook-small' | 'notebook-large'>('live');

  // Step trace for current Secret Santa draw
  const santaSteps = useMemo(() => generateSecretSantaTrace(result), [result]);
  const totalSteps = santaSteps.length;
  const clampedStep = Math.max(0, Math.min(stepIdx, Math.max(0, totalSteps - 1)));
  const currentStep = santaSteps[clampedStep];

  // Probability convergence data for n = 2..20
  const convergenceData = useMemo(() => {
    const rows = [];
    for (let k = 2; k <= 20; k++) {
      rows.push({
        n: k,
        probPercent: Number((theoreticalProbability(k) * 100).toFixed(4)),
        limitPercent: Number((INV_E * 100).toFixed(4)),
      });
    }
    return rows;
  }, []);

  // Live benchmark comparing Secret Santa (Rejection Sampling) vs Recursive & Iterative at n = 5..cmpN
  const liveCompareRows = useMemo(() => {
    const points = [5, 8, 10, 12, 15, 18, 20, 22].filter((k) => k <= cmpN);
    if (!points.includes(cmpN)) points.push(cmpN);
    return points.map((k) => {
      const bm = benchmarkAtN(k);
      return {
        n: k,
        secretSantaMs: bm.secretSantaMs,
        recursiveMs: bm.recursiveMs,
        memoizationMs: bm.memoizationMs,
        iterativeTableMs: bm.iterativeTableMs,
        iterativeO1Ms: bm.iterativeO1Ms,
        inclusionExclusionMs: bm.inclusionExclusionMs,
        recursiveCalls: bm.recursiveCalls,
        secretSantaAttempts: bm.secretSantaAttempts,
      };
    });
  }, [cmpN]);

  const currentCompareSnapshot = liveCompareRows[liveCompareRows.length - 1];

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

  const codeHighlight = useMemo<CodeHighlightState>(() => {
    if (!currentStep) {
      return {
        activeLinesPython: [3],
        activeLinesTs: [1],
        liveVars: [],
        hint: 'Memulai undian_secret_santa.',
      };
    }

    const nVal = currentStep.participants.length;

    if (currentStep.phase === 'init') {
      return {
        activeLinesPython: [3, 4, 5, 7],
        activeLinesTs: [1, 2, 3, 4],
        liveVars: [
          { name: 'n', value: String(nVal) },
          { name: 'percobaan', value: '0' },
        ],
        hint: `Validasi n = ${nVal} >= 2, lalu set percobaan = 0 sebelum masuk loop while True.`,
      };
    }

    if (currentStep.phase === 'shuffle') {
      return {
        activeLinesPython: [8, 9, 10, 11],
        activeLinesTs: [5, 6, 7],
        liveVars: [
          { name: 'percobaan', value: String(currentStep.attemptNumber) },
          { name: 'penerima', value: `[${currentStep.receivers.slice(0, 3).join(', ')}...]` },
        ],
        hint: `Percobaan #${currentStep.attemptNumber}: menyalin daftar peserta dan mengocok penerima secara acak.`,
      };
    }

    if (currentStep.phase === 'check-element') {
      const idx = currentStep.checkIndex ?? 0;
      const giver = currentStep.participants[idx];
      const recv = currentStep.receivers[idx];
      const same = giver === recv;
      return {
        activeLinesPython: [12, 13, 14],
        activeLinesTs: [8, 9, 10],
        liveVars: [
          { name: 'i', value: String(idx) },
          { name: `peserta[${idx}]`, value: giver },
          { name: `penerima[${idx}]`, value: recv },
          { name: 'cocok', value: same ? 'False' : 'cek...' },
        ],
        hint: same
          ? `Titik tetap! peserta[${idx}] == penerima[${idx}] (${giver}), fungsi all() langsung mengembalikan False.`
          : `Memeriksa indeks i = ${idx}: ${giver} != ${recv} lolos, lanjut memeriksa indeks berikutnya.`,
      };
    }

    if (currentStep.phase === 'reject') {
      return {
        activeLinesPython: [15, 8],
        activeLinesTs: [11, 5],
        liveVars: [
          { name: 'percobaan', value: String(currentStep.attemptNumber) },
          { name: 'cocok', value: 'False' },
        ],
        hint: 'Karena cocok == False, blok if cocok dilewati dan while True mengulang ke pengacakan berikutnya.',
      };
    }

    return {
      activeLinesPython: [15, 16],
      activeLinesTs: [11, 12],
      liveVars: [
        { name: 'cocok', value: 'True' },
        { name: 'percobaan', value: String(currentStep.attemptNumber) },
        { name: 'status', value: 'RETURN' },
      ],
      hint: `cocok == True! Mengembalikan pasangan dict(zip(peserta, penerima)) dan percobaan = ${currentStep.attemptNumber}.`,
    };
  }, [currentStep]);

  const handleRunDraw = (list = participants, autoPlay = true) => {
    if (list.length < 2) return;
    const draw = runSecretSantaRejectionSampling(list);
    setResult(draw);
    setStepIdx(0);
    setIsPlaying(autoPlay);
  };

  const handleAddParticipant = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (participants.includes(trimmed)) return;
    const next = [...participants, trimmed];
    setParticipants(next);
    setNewName('');
    handleRunDraw(next, false);
  };

  const handleRemoveParticipant = (idx: number) => {
    if (participants.length <= 2) return;
    const next = participants.filter((_, i) => i !== idx);
    setParticipants(next);
    handleRunDraw(next, false);
  };

  const handleEditName = (idx: number, value: string) => {
    const next = [...participants];
    next[idx] = value;
    setParticipants(next);
  };

  const handlePresetCount = (targetCount: number) => {
    const pool = [...DEFAULT_PARTICIPANTS, ...EXTRA_NAMES];
    const next = Array.from(
      { length: targetCount },
      (_, idx) => pool[idx] ?? `Peserta ${idx + 1}`
    );
    setParticipants(next);
    handleRunDraw(next, false);
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <div className="text-xs font-semibold tracking-widest text-[var(--accent-cyan)] uppercase">
          Simulasi Nyata · Rejection Sampling &amp; Monte Carlo
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Secret Santa Simulation &amp; Probability Lab
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Simulasikan pengundian Secret Santa menggunakan metode{' '}
          <strong>Rejection Sampling</strong> (mengacak ulang jika ada peserta mendapat dirinya
          sendiri) dan uji konvergensi peluangnya menuju <span className="font-mono">1/e ≈ 36.79%</span>{' '}
          melalui eksperimen Monte Carlo.
        </p>
      </header>

      {/* Part 1: Interactive Secret Santa Step-by-Step Visualizer + Live Code Panel */}
      <section className="glass-panel animated-gradient-border rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Gift className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Visualisasi Algoritma Secret Santa (<span className="font-mono text-base">undian_secret_santa</span>)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Rejection Sampling: kocok ulang <span className="font-mono">penerima</span> hingga
                semua <span className="font-mono">peserta[i] ≠ penerima[i]</span>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Preset n:</span>
            {[3, 4, 6, 8, 10].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handlePresetCount(cnt)}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                  participants.length === cnt
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'glass-subtle text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cnt}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowParticipantsEditor((v) => !v)}
              className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              <UserPlus className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
              <span>{showParticipantsEditor ? 'Tutup Editor Nama' : `Edit Nama (${participants.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => handleRunDraw(participants, true)}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-cyan)] px-4 py-2 text-xs font-bold text-white shadow-lg shadow-blue-500/20 transition-transform hover:scale-[1.02]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isPlaying ? 'animate-spin' : ''}`} />
              <span>Jalankan Undian Baru</span>
            </button>
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <div className="glass-subtle rounded-xl p-3">
            <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Jumlah Peserta
            </div>
            <div className="mt-1 font-mono text-xl font-extrabold text-[var(--text-primary)] tabular-nums">
              {result.participants.length}
            </div>
          </div>
          <div className="glass-subtle rounded-xl p-3">
            <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Total Percobaan Undian
            </div>
            <div className="mt-1 font-mono text-xl font-extrabold text-[var(--accent-cyan)] tabular-nums">
              {result.attempts}×
            </div>
          </div>
          <div className="glass-subtle rounded-xl p-3">
            <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Derangement D(n)
            </div>
            <div className="mt-1 truncate font-mono text-lg font-extrabold text-[var(--text-primary)] tabular-nums">
              {formatBigInt(result.validDerangements)}
            </div>
          </div>
          <div className="glass-subtle rounded-xl p-3">
            <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Total Permutasi n!
            </div>
            <div className="mt-1 truncate font-mono text-lg font-extrabold text-[var(--text-primary)] tabular-nums">
              {formatBigInt(result.totalPermutations)}
            </div>
          </div>
          <div className="glass-subtle rounded-xl p-3">
            <div className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
              Peluang Teoritis
            </div>
            <div className="mt-1 font-mono text-xl font-extrabold text-[var(--accent-secondary)] tabular-nums">
              {(result.theoreticalProb * 100).toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Optional Collapsible Participant Editor */}
        {showParticipantsEditor && (
          <div className="glass-subtle space-y-4 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Editor Daftar Peserta ({participants.length})
              </h3>
              <span className="text-[11px] text-[var(--text-muted)]">
                Minimal 2 peserta · Edit nama lalu klik Jalankan Undian Baru
              </span>
            </div>

            <div className="flex gap-2">
              <label htmlFor="new-participant-input" className="sr-only">
                Nama peserta baru
              </label>
              <input
                id="new-participant-input"
                type="text"
                placeholder="Tambah nama peserta..."
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddParticipant();
                }}
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-cyan)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddParticipant}
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 py-2 text-xs font-bold text-white hover:opacity-95"
                aria-label="Tambah peserta"
              >
                <Plus className="h-4 w-4" />
                <span>Tambah</span>
              </button>
            </div>

            <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {participants.map((name, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-5 text-center font-mono text-xs text-[var(--text-muted)]">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleEditName(idx, e.target.value)}
                    aria-label={`Ubah nama peserta ${idx + 1}`}
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--accent-cyan)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveParticipant(idx)}
                    disabled={participants.length <= 2}
                    className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-35"
                    aria-label={`Hapus ${name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Playback Controls Bar (identical workflow to Algorithm Visualization Studio) */}
        <div className="glass-subtle space-y-3 rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-cyan)] px-4 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-[1.02]"
                aria-label={isPlaying ? 'Pause animasi Secret Santa' : 'Play animasi Secret Santa'}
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
                aria-label="Langkah sebelumnya Secret Santa"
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
                aria-label="Langkah berikutnya Secret Santa"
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
                aria-label="Reset visualisasi Secret Santa"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                    aria-label={`Kecepatan Secret Santa ${opt.label}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setShowCode((prev) => !prev)}
                className="glass-panel inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-[var(--border-accent)]"
              >
                <Code2 className="h-3.5 w-3.5 text-[var(--accent-cyan)]" aria-hidden="true" />
                <span>{showCode ? 'Sembunyikan Kode' : 'Tampilkan Kode'}</span>
              </button>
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
              aria-label="Scrubber langkah Secret Santa"
              className="lab-slider w-full"
            />
          </div>
        </div>

        {/* Live Step Narration */}
        <div className="rounded-2xl border border-[var(--border-accent)] bg-[var(--accent-primary)]/10 px-4 py-3 text-sm font-medium text-[var(--text-primary)]">
          <span className="mr-2 font-mono text-xs font-bold text-[var(--accent-cyan)]">
            [Langkah {clampedStep + 1}]
          </span>
          {currentStep?.description}
        </div>

        {/* Visualizer Stacked Boxes + Side-by-side Live Code Tracer */}
        <div className={showCode ? 'grid items-start gap-6 xl:grid-cols-12' : ''}>
          <div className={showCode ? 'min-w-0 xl:col-span-7' : 'min-w-0'}>
            {currentStep && (
              <SecretSantaVisualizer
                step={currentStep}
                theoreticalProb={result.theoreticalProb}
              />
            )}
          </div>

          {showCode && (
            <div className="min-w-0 xl:sticky xl:top-6 xl:col-span-5">
              <AlgorithmCodePanel algoId="secret-santa" highlight={codeHighlight} />
            </div>
          )}
        </div>
      </section>

      {/* Part 2: Probability Visualization & Monte Carlo Simulation */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Percent className="h-5 w-5 text-[var(--accent-cyan)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Probability Visualization &amp; Monte Carlo Simulator
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Perbandingan peluang teoritis <span className="font-mono">D(n)/n!</span> dengan
                garis asimtotik <span className="font-mono">1/e ≈ 36.79%</span> untuk n = 2..20.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Convergence Chart */}
          <div className="glass-subtle rounded-2xl p-4 lg:col-span-7">
            <div className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
              Konvergensi Peluang Derangement D(n) / n! (%)
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={convergenceData} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                  <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                  <YAxis domain={[30, 55]} stroke="var(--text-muted)" tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-panel-solid)',
                      borderColor: 'var(--border-accent)',
                      borderRadius: '12px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <ReferenceLine
                    y={Number((INV_E * 100).toFixed(2))}
                    stroke="#A855F7"
                    strokeDasharray="5 5"
                    label={{
                      value: '1/e ≈ 36.79%',
                      position: 'insideTopRight',
                      fill: '#A855F7',
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="probPercent"
                    name="Peluang D(n)/n! (%)"
                    stroke="#22D3EE"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Interactive Monte Carlo Runner */}
          <div className="glass-subtle flex flex-col justify-between space-y-4 rounded-2xl p-5 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Dice5 className="h-5 w-5 text-[var(--accent-secondary)]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  Eksperimen Simulasi Monte Carlo
                </h3>
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label htmlFor="mc-n-slider" className="font-semibold text-[var(--text-primary)]">
                    Jumlah Peserta (n)
                  </label>
                  <span className="font-mono font-bold text-[var(--accent-cyan)]">n = {mcN}</span>
                </div>
                <input
                  id="mc-n-slider"
                  type="range"
                  min={2}
                  max={20}
                  value={mcN}
                  onChange={(e) => setMcN(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <label
                    htmlFor="mc-trials-slider"
                    className="font-semibold text-[var(--text-primary)]"
                  >
                    Jumlah Percobaan Acak (Trials)
                  </label>
                  <span className="font-mono font-bold text-[var(--accent-cyan)] tabular-nums">
                    {mcTrials.toLocaleString('id-ID')}
                  </span>
                </div>
                <input
                  id="mc-trials-slider"
                  type="range"
                  min={500}
                  max={25000}
                  step={500}
                  value={mcTrials}
                  onChange={(e) => setMcTrials(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>

              <button
                type="button"
                onClick={() => setMcResult(runMonteCarloSimulation(mcN, mcTrials))}
                className="w-full rounded-xl bg-gradient-to-r from-[var(--accent-secondary)] to-[var(--accent-primary)] px-4 py-2.5 text-xs font-bold text-white shadow-md transition-transform hover:scale-[1.01]"
              >
                Jalankan Simulasi Monte Carlo
              </button>
            </div>

            {/* Results Comparison */}
            <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Peluang Teoritis</div>
                <div className="mt-0.5 font-mono text-lg font-extrabold text-[var(--accent-cyan)] tabular-nums">
                  {(mcResult.theoreticalProb * 100).toFixed(3)}%
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Peluang Simulasi</div>
                <div className="mt-0.5 font-mono text-lg font-extrabold text-emerald-400 tabular-nums">
                  {(mcResult.simulatedProb * 100).toFixed(3)}%
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Selisih (Galat)</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">
                  {(mcResult.difference * 100).toFixed(3)}%
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3">
                <div className="text-[11px] text-[var(--text-muted)]">Undian Sukses</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">
                  {mcResult.successes.toLocaleString('id-ID')} /{' '}
                  {mcResult.trials.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Part 3: Perbandingan Algoritma Secret Santa vs Algoritma Rekursif & Iteratif (Notebook) */}
      <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-[var(--accent-cyan)]" aria-hidden="true" />
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Perbandingan Secret Santa vs Algoritma Rekursif &amp; Iteratif
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Sesuai analisis pada notebook: membandingkan <span className="font-mono">undian_secret_santa</span>{' '}
                (Rejection Sampling) dengan algoritma penghitung <span className="font-mono">D(n)</span>{' '}
                (Rekursif Murni, Memoization, Iteratif Tabel, Iteratif O(1), dan Inklusi-Eksklusi).
              </p>
            </div>
          </div>

          <div className="glass-subtle flex flex-wrap items-center gap-1 rounded-xl p-1">
            {(
              [
                { id: 'live', label: 'Benchmark Browser Langsung' },
                { id: 'notebook-small', label: 'Data Notebook: n Kecil (5–28)' },
                { id: 'notebook-large', label: 'Data Notebook: n Besar (100–900)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCmpMode(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  cmpMode === tab.id
                    ? 'bg-[var(--accent-primary)] text-white shadow-sm'
                    : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary Comparison Role Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="glass-subtle rounded-2xl border border-pink-400/35 p-4 space-y-2">
            <div className="font-mono text-xs font-bold text-pink-400 uppercase">
              Undian Secret Santa (Rejection Sampling)
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Menghasilkan <strong>1 pasangan acak valid</strong>. Karena peluang lolos konvergen ke{' '}
              <span className="font-mono">1/e ≈ 36.8%</span>, rata-rata hanya butuh{' '}
              <span className="font-mono font-bold text-[var(--text-primary)]">e ≈ 2.72</span> pengacakan{' '}
              (<span className="font-mono">O(n)</span> waktu ekspektasi, <span className="font-mono">O(n)</span> ruang).
            </p>
          </div>
          <div className="glass-subtle rounded-2xl border border-amber-400/35 p-4 space-y-2">
            <div className="font-mono text-xs font-bold text-amber-400 uppercase">
              Rekursif Murni vs Memoization
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Rekursif Murni meledak <span className="font-mono">O(φⁿ)</span> (pada{' '}
              <span className="font-mono">n = 28</span> butuh <strong>1.028.457</strong> panggilan). Memoization
              mempercepat ke <span className="font-mono">O(n)</span>, tetapi kena{' '}
              <span className="font-mono text-rose-400">RecursionError</span> pada{' '}
              <span className="font-mono">n = 3000</span> di Python.
            </p>
          </div>
          <div className="glass-subtle rounded-2xl border border-[var(--border-accent)] p-4 space-y-2">
            <div className="font-mono text-xs font-bold text-[var(--accent-cyan)] uppercase">
              Iteratif O(1) &amp; Tabel DP
            </div>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Waktu linear <span className="font-mono">O(n)</span> tanpa batas stack rekursi. Versi{' '}
              <strong>Iteratif O(1)</strong> tercepat pada benchmark notebook dan sukses menghitung{' '}
              <span className="font-mono">D(3000)</span> (9.131 digit) tanpa gagal.
            </p>
          </div>
        </div>

        {/* Interactive Chart + Table for the selected comparison mode */}
        {cmpMode === 'live' && (
          <div className="space-y-4">
            <div className="glass-subtle flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
              <div className="min-w-[220px] flex-1">
                <div className="mb-1 flex justify-between text-xs">
                  <label htmlFor="santa-cmp-n" className="font-bold text-[var(--text-primary)]">
                    Rentang Uji Benchmark Browser (n = 5 sampai {cmpN})
                  </label>
                  <span className="font-mono text-[var(--accent-cyan)]">n = {cmpN}</span>
                </div>
                <input
                  id="santa-cmp-n"
                  type="range"
                  min={8}
                  max={22}
                  value={cmpN}
                  onChange={(e) => setCmpN(Number(e.target.value))}
                  className="lab-slider w-full"
                />
              </div>
              {currentCompareSnapshot && (
                <div className="flex flex-wrap gap-3 font-mono text-xs">
                  <div className="rounded-lg bg-[var(--bg-panel)] px-3 py-1.5">
                    <span className="text-[var(--text-muted)]">Secret Santa: </span>
                    <strong className="text-pink-400">{currentCompareSnapshot.secretSantaMs} ms</strong>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-panel)] px-3 py-1.5">
                    <span className="text-[var(--text-muted)]">Iteratif O(1): </span>
                    <strong className="text-[var(--accent-cyan)]">{currentCompareSnapshot.iterativeO1Ms} ms</strong>
                  </div>
                  <div className="rounded-lg bg-[var(--bg-panel)] px-3 py-1.5">
                    <span className="text-[var(--text-muted)]">Rekursif Murni: </span>
                    <strong className="text-amber-400">
                      {currentCompareSnapshot.recursiveMs ?? 'Lambat'} ms ({currentCompareSnapshot.recursiveCalls.toLocaleString('id-ID')} call)
                    </strong>
                  </div>
                </div>
              )}
            </div>

            <div className="glass-subtle rounded-2xl p-4">
              <div className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                Waktu Eksekusi Nyata (ms, skala log): Secret Santa vs Rekursif &amp; Iteratif
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={liveCompareRows} margin={{ top: 10, right: 16, left: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                    <YAxis scale="log" domain={['auto', 'auto']} stroke="var(--text-muted)" tick={{ fontSize: 11 }} width={58} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-panel-solid)',
                        borderColor: 'var(--border-accent)',
                        borderRadius: '12px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line type="monotone" dataKey="secretSantaMs" name="Secret Santa (Rejection)" stroke="#EC4899" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="recursiveMs" name="Rekursif Murni" stroke="#F59E0B" strokeWidth={2.4} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="memoizationMs" name="Memoization" stroke="#A855F7" strokeWidth={2.2} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="iterativeTableMs" name="Iteratif Tabel" stroke="#3B82F6" strokeWidth={2.2} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="iterativeO1Ms" name="Iteratif O(1)" stroke="#22D3EE" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {cmpMode === 'notebook-small' && (
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="glass-subtle rounded-2xl p-4 lg:col-span-6">
              <div className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                Benchmark Notebook n = 5..28 (detik, skala log)
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={NOTEBOOK_SMALL_BENCHMARKS} margin={{ top: 10, right: 14, left: 4, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                    <YAxis scale="log" domain={['auto', 'auto']} stroke="var(--text-muted)" tick={{ fontSize: 11 }} width={64} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-panel-solid)',
                        borderColor: 'var(--border-accent)',
                        borderRadius: '12px',
                        color: 'var(--text-primary)',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line type="monotone" dataKey="recursiveSec" name="Rekursif Murni (s)" stroke="#F59E0B" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="memoSec" name="Memoization (s)" stroke="#A855F7" strokeWidth={2.2} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="iterativeTableSec" name="Iteratif Tabel (s)" stroke="#3B82F6" strokeWidth={2.2} dot={{ r: 3 }} isAnimationActive={false} />
                    <Line type="monotone" dataKey="iterativeO1Sec" name="Iteratif O(1) (s)" stroke="#22D3EE" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-subtle overflow-x-auto rounded-2xl p-4 lg:col-span-6">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                    <th className="py-2 pr-3">n</th>
                    <th className="py-2 pr-3">Panggilan Rekursif</th>
                    <th className="py-2 pr-3">Rekursif (s)</th>
                    <th className="py-2 pr-3">Memo (s)</th>
                    <th className="py-2">Iteratif O(1) (s)</th>
                  </tr>
                </thead>
                <tbody>
                  {NOTEBOOK_SMALL_BENCHMARKS.map((row) => (
                    <tr key={row.n} className="border-b border-[var(--border-subtle)]/50 tabular-nums">
                      <td className="py-2 pr-3 font-bold text-[var(--text-primary)]">{row.n}</td>
                      <td className="py-2 pr-3 text-amber-400">{row.recursiveCalls.toLocaleString('id-ID')}</td>
                      <td className="py-2 pr-3 text-amber-300">{row.recursiveSec.toFixed(6)}</td>
                      <td className="py-2 pr-3 text-purple-400">{row.memoSec.toFixed(6)}</td>
                      <td className="py-2 font-bold text-[var(--accent-cyan)]">{row.iterativeO1Sec.toFixed(6)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {cmpMode === 'notebook-large' && (
          <div className="space-y-4">
            <div className="grid gap-5 lg:grid-cols-12">
              <div className="glass-subtle rounded-2xl p-4 lg:col-span-6">
                <div className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
                  Benchmark Notebook n = 100..900 (detik, tanpa Rekursif Murni)
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={NOTEBOOK_LARGE_BENCHMARKS} margin={{ top: 10, right: 14, left: 4, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                      <XAxis dataKey="n" stroke="var(--text-muted)" tick={{ fontSize: 11 }} />
                      <YAxis stroke="var(--text-muted)" tick={{ fontSize: 11 }} width={64} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--bg-panel-solid)',
                          borderColor: 'var(--border-accent)',
                          borderRadius: '12px',
                          color: 'var(--text-primary)',
                          fontSize: '12px',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="iterativeO1Sec" name="Iteratif O(1)" fill="#22D3EE" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                      <Bar dataKey="iterativeTableSec" name="Iteratif Tabel" fill="#3B82F6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                      <Bar dataKey="memoSec" name="Memoization" fill="#A855F7" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                      <Bar dataKey="inclusionExclusionSec" name="Inklusi-Eksklusi" fill="#10B981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="glass-subtle overflow-x-auto rounded-2xl p-4 lg:col-span-6">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 pr-3">n</th>
                      <th className="py-2 pr-3">Iter O(1) (s)</th>
                      <th className="py-2 pr-3">Tabel DP (s)</th>
                      <th className="py-2 pr-3">Memo (s)</th>
                      <th className="py-2">Incl-Excl (s)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {NOTEBOOK_LARGE_BENCHMARKS.map((row) => (
                      <tr key={row.n} className="border-b border-[var(--border-subtle)]/50 tabular-nums">
                        <td className="py-2 pr-3 font-bold text-[var(--text-primary)]">{row.n}</td>
                        <td className="py-2 pr-3 font-bold text-[var(--accent-cyan)]">{row.iterativeO1Sec.toFixed(6)}</td>
                        <td className="py-2 pr-3 text-blue-400">{row.iterativeTableSec.toFixed(6)}</td>
                        <td className="py-2 pr-3 text-purple-400">{row.memoSec.toFixed(6)}</td>
                        <td className="py-2 text-emerald-400">{row.inclusionExclusionSec.toFixed(6)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs text-[var(--text-secondary)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
              <div>
                <strong>Uji Batas Stack Notebook (n = 3000):</strong> dengan{' '}
                <span className="font-mono">sys.setrecursionlimit(1000)</span>,{' '}
                <span className="font-mono text-rose-400">derangement_memo(3000)</span> memicu{' '}
                <span className="font-mono">RecursionError</span>, sedangkan{' '}
                <span className="font-mono text-[var(--accent-cyan)]">derangement_iteratif(3000)</span>{' '}
                berhasil menghasilkan nilai dengan <strong>9.131 digit</strong>.
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
