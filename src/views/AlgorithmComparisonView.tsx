import { useMemo, useState } from 'react';
import { BarChart3, CheckSquare, Cpu, LineChart as LineIcon, Sparkles, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ALGORITHMS_META,
  AlgorithmId,
  benchmarkAtN,
  derangementIterativeO1,
  formatBigInt,
  getRecommendedAlgorithm,
} from '../algorithms/derangement';

type ChartKind = 'line' | 'bar' | 'area';
type MetricKind = 'operations' | 'time' | 'memory';
type ComparisonAlgoId = AlgorithmId | 'secret-santa';

interface ComparisonAlgoEntry {
  id: ComparisonAlgoId;
  code: string;
  name: string;
  shortName: string;
  timeComplexity: string;
  spaceComplexity: string;
  pros: string[];
  cons: string[];
}

const COMPARE_ALGOS: ComparisonAlgoEntry[] = [
  ...ALGORITHMS_META.map((a) => ({
    id: a.id as ComparisonAlgoId,
    code: a.code,
    name: a.name,
    shortName: a.shortName,
    timeComplexity: a.timeComplexity,
    spaceComplexity: a.spaceComplexity,
    pros: a.pros,
    cons: a.cons,
  })),
  {
    id: 'secret-santa',
    code: 'G',
    name: 'Secret Santa (Rejection Sampling)',
    shortName: 'Secret Santa',
    timeComplexity: 'O(n) ekspektasi',
    spaceComplexity: 'O(n)',
    pros: ['Menghasilkan 1 undian acak nyata rata-rata dalam ~2.72 kali kocok (peluang 1/e)'],
    cons: ['Bersifat probabilistik (bukan penghitung jumlah D(n))'],
  },
];

const ALGO_COLORS: Record<ComparisonAlgoId, string> = {
  'brute-force': '#F43F5E',
  recursive: '#F59E0B',
  memoization: '#A855F7',
  'iterative-table': '#3B82F6',
  'iterative-o1': '#22D3EE',
  'inclusion-exclusion': '#10B981',
  'secret-santa': '#EC4899',
};

export function AlgorithmComparisonView() {
  const [maxN, setMaxN] = useState<number>(12);
  const [chartType, setChartType] = useState<ChartKind>('line');
  const [metric, setMetric] = useState<MetricKind>('operations');
  const [logScale, setLogScale] = useState<boolean>(true);
  const [enabledAlgos, setEnabledAlgos] = useState<Record<ComparisonAlgoId, boolean>>({
    'brute-force': true,
    recursive: true,
    memoization: true,
    'iterative-table': true,
    'iterative-o1': true,
    'inclusion-exclusion': true,
    'secret-santa': true,
  });

  const seriesData = useMemo(() => {
    const rows = [];
    for (let k = 2; k <= maxN; k++) {
      const bm = benchmarkAtN(k);
      rows.push({
        n: k,
        'brute-force':
          metric === 'time'
            ? bm.bruteForceMs
            : metric === 'memory'
              ? k <= 7
                ? k
                : null
              : bm.bruteForceOps,
        recursive:
          metric === 'time'
            ? bm.recursiveMs
            : metric === 'memory'
              ? k <= 20
                ? k
                : null
              : bm.recursiveCalls,
        memoization:
          metric === 'time'
            ? bm.memoizationMs
            : metric === 'memory'
              ? bm.memoryMemoUnits
              : bm.memoCalls,
        'iterative-table':
          metric === 'time'
            ? bm.iterativeTableMs
            : metric === 'memory'
              ? bm.memoryTableUnits
              : bm.iterativeOps,
        'iterative-o1':
          metric === 'time'
            ? bm.iterativeO1Ms
            : metric === 'memory'
              ? bm.memoryO1Units
              : bm.iterativeOps,
        'inclusion-exclusion':
          metric === 'time'
            ? bm.inclusionExclusionMs
            : metric === 'memory'
              ? bm.memoryInclusionUnits
              : bm.iterativeOps,
        'secret-santa':
          metric === 'time'
            ? bm.secretSantaMs
            : metric === 'memory'
              ? bm.memorySecretSantaUnits
              : bm.secretSantaExpectedOps,
      });
    }
    return rows;
  }, [maxN, metric]);

  const currentBenchmark = useMemo(() => benchmarkAtN(maxN), [maxN]);
  const recommendation = useMemo(() => getRecommendedAlgorithm(maxN), [maxN]);

  const toggleAlgo = (id: ComparisonAlgoId) => {
    setEnabledAlgos((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeAlgos = COMPARE_ALGOS.filter((a) => enabledAlgos[a.id]);

  const yAxisScale = logScale && metric !== 'memory' ? 'log' : 'auto';

  const renderChart = () => {
    const commonProps = {
      data: seriesData,
      margin: { top: 12, right: 18, left: 6, bottom: 4 },
    };

    const axesAndGrid = (
      <>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
        <XAxis
          dataKey="n"
          stroke="var(--text-muted)"
          tick={{ fontSize: 12 }}
          label={{ value: 'n (Peserta)', position: 'insideBottomRight', offset: -2, fill: 'var(--text-muted)', fontSize: 11 }}
        />
        <YAxis
          scale={yAxisScale}
          domain={yAxisScale === 'log' ? ['auto', 'auto'] : [0, 'auto']}
          allowDataOverflow={yAxisScale === 'log'}
          stroke="var(--text-muted)"
          tick={{ fontSize: 11 }}
          width={64}
        />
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
      </>
    );

    if (chartType === 'bar') {
      return (
        <BarChart {...commonProps}>
          {axesAndGrid}
          {activeAlgos.map((algo) => (
            <Bar
              key={algo.id}
              dataKey={algo.id}
              name={algo.shortName}
              fill={ALGO_COLORS[algo.id]}
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      );
    }

    if (chartType === 'area') {
      return (
        <AreaChart {...commonProps}>
          {axesAndGrid}
          {activeAlgos.map((algo) => (
            <Area
              key={algo.id}
              type="monotone"
              dataKey={algo.id}
              name={algo.shortName}
              stroke={ALGO_COLORS[algo.id]}
              fill={ALGO_COLORS[algo.id]}
              fillOpacity={0.14}
              strokeWidth={2.2}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      );
    }

    return (
      <LineChart {...commonProps}>
        {axesAndGrid}
        {activeAlgos.map((algo) => (
          <Line
            key={algo.id}
            type="monotone"
            dataKey={algo.id}
            name={algo.shortName}
            stroke={ALGO_COLORS[algo.id]}
            strokeWidth={2.4}
            dot={{ r: 3 }}
            activeDot={{ r: 5 }}
            connectNulls={false}
            isAnimationActive={false}
          />
        ))}
      </LineChart>
    );
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <div className="text-xs font-semibold tracking-widest text-[var(--accent-cyan)] uppercase">
          Benchmark &amp; Perbandingan Empiris
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
          Algorithm Comparison &amp; Benchmark
        </h1>
        <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
          Bandingkan waktu eksekusi nyata di browser, pertumbuhan jumlah operasi, jumlah pemanggilan
          fungsi, serta kebutuhan memori untuk seluruh 6 algoritma penghitung <span className="font-mono">D(n)</span>{' '}
          dan metode pengundian <strong>Secret Santa (Rejection Sampling)</strong>.
        </p>
      </header>

      {/* Interactive Controls & Recommendation */}
      <section className="glass-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Slider & Metric Options */}
          <div className="space-y-4 lg:col-span-7">
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor="cmp-n-slider" className="font-bold text-[var(--text-primary)]">
                  Rentang Uji Nilai n (2 sampai {maxN})
                </label>
                <span className="font-mono text-[var(--accent-cyan)] tabular-nums">
                  D({maxN}) = {formatBigInt(derangementIterativeO1(maxN))}
                </span>
              </div>
              <input
                id="cmp-n-slider"
                type="range"
                min={3}
                max={25}
                value={maxN}
                onChange={(e) => setMaxN(Number(e.target.value))}
                className="lab-slider w-full"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
                <span>n = 3</span>
                <span>n = 10</span>
                <span>n = 18</span>
                <span>n = 25</span>
              </div>
            </div>

            {/* Chart Type + Metric Toggles */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="glass-subtle flex items-center gap-1 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setChartType('line')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    chartType === 'line'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <LineIcon className="h-3.5 w-3.5" /> Line
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('bar')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    chartType === 'bar'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <BarChart3 className="h-3.5 w-3.5" /> Bar
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('area')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    chartType === 'area'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <TrendingUp className="h-3.5 w-3.5" /> Area
                </button>
              </div>

              <div className="glass-subtle flex items-center gap-1 rounded-xl p-1">
                {(
                  [
                    { id: 'operations', label: 'Operasi / Panggilan' },
                    { id: 'time', label: 'Waktu Nyata (ms)' },
                    { id: 'memory', label: 'Unit Memori' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetric(m.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      metric === m.id
                        ? 'bg-[var(--accent-cyan)]/25 text-[var(--accent-cyan)] ring-1 ring-[var(--border-accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {metric !== 'memory' && (
                <label className="glass-subtle flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={logScale}
                    onChange={(e) => setLogScale(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[var(--accent-cyan)]"
                  />
                  <span>Skala Logaritmik</span>
                </label>
              )}
            </div>

            {/* Algorithm Filter Checkboxes */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Filter Algoritma pada Grafik:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {COMPARE_ALGOS.map((algo) => (
                  <label
                    key={algo.id}
                    className="glass-subtle flex cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
                  >
                    <input
                      type="checkbox"
                      checked={enabledAlgos[algo.id]}
                      onChange={() => toggleAlgo(algo.id)}
                      className="h-3.5 w-3.5"
                      style={{ accentColor: ALGO_COLORS[algo.id] }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: ALGO_COLORS[algo.id] }}
                      aria-hidden="true"
                    />
                    <span>{algo.shortName}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Automatic Efficiency Recommendation Card */}
          <div className="glass-subtle animated-gradient-border flex flex-col justify-between rounded-2xl p-5 lg:col-span-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[var(--accent-cyan)] uppercase">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Rekomendasi Otomatis (n = {maxN})</span>
              </div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {recommendation.headline}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {recommendation.explanation}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border-subtle)] pt-3 font-mono text-xs">
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Panggilan Rekursif</div>
                <div className="font-bold text-amber-400 tabular-nums">
                  {currentBenchmark.recursiveCalls.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Panggilan Memo</div>
                <div className="font-bold text-purple-400 tabular-nums">
                  {currentBenchmark.memoCalls.toLocaleString('id-ID')}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--text-muted)]">Iterasi O(1)</div>
                <div className="font-bold text-[var(--accent-cyan)] tabular-nums">
                  {currentBenchmark.iterativeOps}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Recharts Container */}
        <div className="glass-subtle rounded-2xl p-4">
          <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="font-semibold text-[var(--text-primary)]">
              Grafik{' '}
              {metric === 'operations'
                ? 'Jumlah Operasi / Pemanggilan Fungsi'
                : metric === 'time'
                  ? 'Waktu Eksekusi Benchmark Nyata (ms)'
                  : 'Penggunaan Memori Tambahan (Unit)'}
            </span>
            <span>
              Brute Force dihentikan di n &gt; 7 dan Rekursif Murni di n &gt; 20 demi stabilitas
              browser.
            </span>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Full Complexity Comparison Table */}
      <section className="glass-panel rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-[var(--accent-cyan)]" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Tabel Perbandingan Kompleksitas &amp; Karakteristik (6 Algoritma D(n) + Secret Santa)
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                <th className="py-3 pr-4">Algoritma</th>
                <th className="py-3 pr-4">Kompleksitas Waktu</th>
                <th className="py-3 pr-4">Kompleksitas Ruang</th>
                <th className="py-3 pr-4">Benchmark n = {maxN}</th>
                <th className="py-3">Kelebihan &amp; Keterbatasan</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_ALGOS.map((algo) => {
                const liveVal =
                  algo.id === 'brute-force'
                    ? currentBenchmark.bruteForceMs !== null
                      ? `${currentBenchmark.bruteForceMs} ms`
                      : 'Tidak layak (n > 7)'
                    : algo.id === 'recursive'
                      ? currentBenchmark.recursiveMs !== null
                        ? `${currentBenchmark.recursiveMs} ms (${currentBenchmark.recursiveCalls.toLocaleString('id-ID')} call)`
                        : `Terlalu besar (${currentBenchmark.recursiveCalls.toLocaleString('id-ID')} call)`
                      : algo.id === 'memoization'
                        ? `${currentBenchmark.memoizationMs} ms (${currentBenchmark.memoCalls} call)`
                        : algo.id === 'iterative-table'
                          ? `${currentBenchmark.iterativeTableMs} ms`
                          : algo.id === 'iterative-o1'
                            ? `${currentBenchmark.iterativeO1Ms} ms`
                            : algo.id === 'inclusion-exclusion'
                              ? `${currentBenchmark.inclusionExclusionMs} ms`
                              : `${currentBenchmark.secretSantaMs} ms (${currentBenchmark.secretSantaAttempts}× acak)`;

                return (
                  <tr
                    key={algo.id}
                    className="border-b border-[var(--border-subtle)]/60 align-top"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: ALGO_COLORS[algo.id] }}
                        />
                        <span className="font-display font-bold text-[var(--text-primary)]">
                          {algo.code}. {algo.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 font-mono font-semibold text-[var(--accent-cyan)]">
                      {algo.timeComplexity}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-[var(--text-primary)]">
                      {algo.spaceComplexity}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-xs text-[var(--text-secondary)] tabular-nums">
                      {liveVal}
                    </td>
                    <td className="py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      <div className="text-emerald-400">+ {algo.pros[0]}</div>
                      <div className="text-rose-400">- {algo.cons[0]}</div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
