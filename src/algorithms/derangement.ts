export type AlgorithmId =
  | 'brute-force'
  | 'recursive'
  | 'memoization'
  | 'iterative-table'
  | 'iterative-o1'
  | 'inclusion-exclusion';

export interface AlgorithmMeta {
  id: AlgorithmId;
  code: string;
  name: string;
  shortName: string;
  timeComplexity: string;
  spaceComplexity: string;
  maxRecommendedN: number;
  minN: number;
  summary: string;
  formulaLatex: string;
  pros: string[];
  cons: string[];
}

export const ALGORITHMS_META: AlgorithmMeta[] = [
  {
    id: 'brute-force',
    code: 'A',
    name: 'Brute Force',
    shortName: 'Brute Force',
    timeComplexity: 'O(n × n!)',
    spaceComplexity: 'O(n)',
    minN: 1,
    maxRecommendedN: 5,
    summary:
      'Membangkitkan seluruh n! permutasi dan memeriksa satu per satu apakah terdapat titik tetap p[i] = i.',
    formulaLatex: 'D(n) = \\sum_{\\pi \\in S_n} \\mathbf{1}[\\forall i,\\; \\pi(i) \\neq i]',
    pros: ['Sangat intuitif untuk verifikasi nilai n kecil', 'Menunjukkan secara nyata seluruh ruang permutasi'],
    cons: ['Ledakan faktorial n! tidak praktis untuk n > 9', 'Mengulang pemeriksaan permutasi yang tidak valid'],
  },
  {
    id: 'recursive',
    code: 'B',
    name: 'Rekursif Murni (Naive)',
    shortName: 'Rekursif Murni',
    timeComplexity: 'O(φⁿ)',
    spaceComplexity: 'O(n)',
    minN: 0,
    maxRecommendedN: 6,
    summary:
      'Menerjemahkan relasi rekurensi D(n) = (n-1)[D(n-1) + D(n-2)] secara langsung tanpa menyimpan hasil submasalah.',
    formulaLatex: 'D(n) = (n - 1)\\big[D(n - 1) + D(n - 2)\\big]',
    pros: ['Implementasi sangat ringkas sesuai definisi matematis'],
    cons: [
      'Menghitung ulang submasalah yang sama secara eksponensial Θ(φⁿ)',
      'Risiko Stack Overflow dan sangat lambat untuk n > 25',
    ],
  },
  {
    id: 'memoization',
    code: 'C',
    name: 'Rekursif dengan Memoization',
    shortName: 'Memoization',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    minN: 0,
    maxRecommendedN: 10,
    summary:
      'Top-Down Dynamic Programming: menyimpan setiap hasil D(k) ke dalam cache memory agar hanya dihitung satu kali.',
    formulaLatex: 'D(n) = \\text{memo}[n] \\;\\text{atau}\\; (n-1)[D(n-1)+D(n-2)]',
    pros: [
      'Memangkas kompleksitas dari O(φⁿ) menjadi linear O(n)',
      'Tetap mempertahankan struktur rekursif yang mudah dibaca',
    ],
    cons: [
      'Membutuhkan memori O(n) untuk cache dan call stack',
      'Berpotensi RecursionError jika n melampaui batas kedalaman stack',
    ],
  },
  {
    id: 'iterative-table',
    code: 'D',
    name: 'Iteratif dengan Tabel DP',
    shortName: 'Iteratif Tabel',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    minN: 0,
    maxRecommendedN: 14,
    summary:
      'Bottom-Up Dynamic Programming: mengisi array D[0..n] secara berurutan dari kasus dasar menuju n.',
    formulaLatex: 'D[i] = (i - 1) \\times (D[i - 1] + D[i - 2])',
    pros: [
      'Bebas dari risiko Stack Overflow karena tanpa rekursi',
      'Waktu eksekusi linear O(n) dan seluruh riwayat D[0..n] tersedia',
    ],
    cons: ['Masih mengalokasikan array berukuran O(n)'],
  },
  {
    id: 'iterative-o1',
    code: 'E',
    name: 'Iteratif Dua Variabel (O(1))',
    shortName: 'Iteratif O(1)',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    minN: 0,
    maxRecommendedN: 14,
    summary:
      'Mengoptimalkan memori menjadi konstan O(1) dengan hanya menyimpan dua nilai terakhir (prev2 dan prev1).',
    formulaLatex: '\\text{curr} = (i - 1) \\times (\\text{prev1} + \\text{prev2})',
    pros: [
      'Paling efisien: waktu O(n) dan ruang tambahan O(1)',
      'Aman dari Stack Overflow untuk n ribuan',
    ],
    cons: ['Tidak menyimpan tabel nilai D(0..n-1) jika dibutuhkan kembali'],
  },
  {
    id: 'inclusion-exclusion',
    code: 'F',
    name: 'Inklusi-Eksklusi',
    shortName: 'Inklusi-Eksklusi',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    minN: 0,
    maxRecommendedN: 12,
    summary:
      'Menghitung derangement dengan rumus tertutup bergantian tanda menggunakan aritmetika bilangan bulat eksak.',
    formulaLatex: 'D(n) = \\sum_{k=0}^{n} (-1)^k \\frac{n!}{k!}',
    pros: [
      'Berbasis rumus kombinatorial tertutup yang elegan',
      'Ruang O(1) dan bebas galat pembulatan dengan integer division',
    ],
    cons: [
      'Memerlukan perhitungan n! terlebih dahulu sehingga konstanta waktu sedikit lebih besar untuk n besar',
    ],
  },
];

export const PHI = (1 + Math.sqrt(5)) / 2;
export const INV_E = 1 / Math.E;

export function factorial(n: number): bigint {
  if (n < 0) throw new Error('n must be non-negative');
  let res = 1n;
  for (let i = 2; i <= n; i++) {
    res *= BigInt(i);
  }
  return res;
}

/**
 * A. Brute Force (O(n * n!))
 * Generates all permutations of [0..n-1] iteratively (Heap's algorithm) and counts fixed-point-free ones.
 */
export function derangementBruteForce(n: number): bigint {
  if (n < 0) throw new Error('n must be non-negative');
  if (n === 0) return 1n;
  if (n === 1) return 0n;
  if (n > 9) {
    throw new Error('Brute Force dibatasi hingga n <= 9 untuk menjaga responsivitas browser.');
  }

  const arr = Array.from({ length: n }, (_, i) => i);
  const c = new Array<number>(n).fill(0);
  let count = 0n;

  const isDerangement = (perm: number[]) => {
    for (let i = 0; i < perm.length; i++) {
      if (perm[i] === i) return false;
    }
    return true;
  };

  if (isDerangement(arr)) count++;

  let i = 0;
  while (i < n) {
    if (c[i] < i) {
      if (i % 2 === 0) {
        [arr[0], arr[i]] = [arr[i], arr[0]];
      } else {
        [arr[c[i]], arr[i]] = [arr[i], arr[c[i]]];
      }
      if (isDerangement(arr)) count++;
      c[i]++;
      i = 0;
    } else {
      c[i] = 0;
      i++;
    }
  }
  return count;
}

/**
 * B. Naive Recursive (O(phi^n))
 */
export function derangementRecursive(n: number): { value: bigint; calls: number } {
  if (n < 0) throw new Error('n must be non-negative');
  if (n > 26) {
    throw new Error('Rekursif murni dibatasi hingga n <= 26 agar tidak membekukan tab browser.');
  }
  let calls = 0;
  function rec(k: number): bigint {
    calls++;
    if (k === 0) return 1n;
    if (k === 1) return 0n;
    return BigInt(k - 1) * (rec(k - 1) + rec(k - 2));
  }
  const value = rec(n);
  return { value, calls };
}

/**
 * C. Recursive with Memoization (Top-Down DP, O(n) time, O(n) space)
 */
export function derangementMemo(n: number): {
  value: bigint;
  calls: number;
  cacheHits: number;
  cacheMisses: number;
} {
  if (n < 0) throw new Error('n must be non-negative');
  const memo = new Map<number, bigint>();
  let calls = 0;
  let cacheHits = 0;
  let cacheMisses = 0;

  function rec(k: number): bigint {
    calls++;
    if (memo.has(k)) {
      cacheHits++;
      return memo.get(k)!;
    }
    cacheMisses++;
    let ans: bigint;
    if (k === 0) ans = 1n;
    else if (k === 1) ans = 0n;
    else ans = BigInt(k - 1) * (rec(k - 1) + rec(k - 2));
    memo.set(k, ans);
    return ans;
  }

  const value = rec(n);
  return { value, calls, cacheHits, cacheMisses };
}

/**
 * D. Iterative Bottom-Up with DP Table (O(n) time, O(n) space)
 */
export function derangementIterativeTable(n: number): { value: bigint; table: bigint[] } {
  if (n < 0) throw new Error('n must be non-negative');
  if (n === 0) return { value: 1n, table: [1n] };
  if (n === 1) return { value: 0n, table: [1n, 0n] };
  const D = new Array<bigint>(n + 1);
  D[0] = 1n;
  D[1] = 0n;
  for (let i = 2; i <= n; i++) {
    D[i] = BigInt(i - 1) * (D[i - 1] + D[i - 2]);
  }
  return { value: D[n], table: D };
}

/**
 * E. Iterative Two-Variables (O(n) time, O(1) space)
 */
export function derangementIterativeO1(n: number): bigint {
  if (n < 0) throw new Error('n must be non-negative');
  if (n === 0) return 1n;
  if (n === 1) return 0n;
  let prev2 = 1n;
  let prev1 = 0n;
  for (let i = 2; i <= n; i++) {
    const curr = BigInt(i - 1) * (prev1 + prev2);
    prev2 = prev1;
    prev1 = curr;
  }
  return prev1;
}

/**
 * F. Inclusion-Exclusion with exact integer arithmetic (O(n) time, O(1) space)
 */
export function derangementInclusionExclusion(n: number): bigint {
  if (n < 0) throw new Error('n must be non-negative');
  let total = 0n;
  let term = factorial(n);
  for (let k = 0; k <= n; k++) {
    if (k % 2 === 0) {
      total += term;
    } else {
      total -= term;
    }
    if (k < n) {
      term = term / BigInt(k + 1);
    }
  }
  return total;
}

/**
 * Compute exact theoretical probability D(n) / n! with high precision
 */
export function theoreticalProbability(n: number): number {
  if (n === 0) return 1;
  if (n === 1) return 0;
  // Use alternating series 1 - 1/1! + 1/2! - ... + (-1)^n / n! for precision even when n! is huge
  let sum = 0;
  let invFact = 1;
  for (let k = 0; k <= n; k++) {
    if (k > 0) invFact /= k;
    sum += k % 2 === 0 ? invFact : -invFact;
  }
  return sum;
}

/**
 * Format large BigInt neatly (full string if <= 18 digits, else scientific/truncated preview)
 */
export function formatBigInt(val: bigint, maxDigits = 18): string {
  const s = val.toString();
  if (s.length <= maxDigits) {
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  return `${s.slice(0, 6)}.${s.slice(6, 10)}×10^${s.length - 1} (${s.length} digit)`;
}

export interface SecretSantaAttempt {
  attemptNumber: number;
  receivers: string[];
  fixedPointIndices: number[];
  isValid: boolean;
}

export interface SecretSantaResult {
  participants: string[];
  assignments: Array<{ giver: string; receiver: string }>;
  attempts: number;
  attemptHistory: SecretSantaAttempt[];
  totalPermutations: bigint;
  validDerangements: bigint;
  theoreticalProb: number;
}

function shuffleCopy<T>(items: T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Secret Santa Rejection Sampling (matching the notebook)
 */
export function runSecretSantaRejectionSampling(
  participants: string[],
  rng: () => number = Math.random
): SecretSantaResult {
  const n = participants.length;
  if (n < 2) {
    throw new Error('Secret Santa membutuhkan minimal 2 peserta.');
  }

  const attemptHistory: SecretSantaAttempt[] = [];
  let attempts = 0;

  while (true) {
    attempts++;
    const receivers = shuffleCopy(participants, rng);
    const fixedPointIndices: number[] = [];
    for (let i = 0; i < n; i++) {
      if (receivers[i] === participants[i]) {
        fixedPointIndices.push(i);
      }
    }
    const isValid = fixedPointIndices.length === 0;
    if (attemptHistory.length < 25 || isValid) {
      attemptHistory.push({
        attemptNumber: attempts,
        receivers,
        fixedPointIndices,
        isValid,
      });
    }
    if (isValid) {
      return {
        participants,
        assignments: participants.map((giver, idx) => ({
          giver,
          receiver: receivers[idx],
        })),
        attempts,
        attemptHistory,
        totalPermutations: factorial(n),
        validDerangements: derangementIterativeO1(n),
        theoreticalProb: theoreticalProbability(n),
      };
    }
  }
}

export interface MonteCarloResult {
  n: number;
  trials: number;
  successes: number;
  simulatedProb: number;
  theoreticalProb: number;
  difference: number;
  derangementCount: bigint;
}

export function runMonteCarloSimulation(
  n: number,
  trials: number,
  rng: () => number = Math.random
): MonteCarloResult {
  let successes = 0;
  const arr = Array.from({ length: n }, (_, i) => i);

  for (let t = 0; t < trials; t++) {
    // Fisher-Yates shuffle
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    let isDerangement = true;
    for (let i = 0; i < n; i++) {
      if (arr[i] === i) {
        isDerangement = false;
        break;
      }
    }
    if (isDerangement) successes++;
  }

  const simulatedProb = successes / trials;
  const theo = theoreticalProbability(n);
  return {
    n,
    trials,
    successes,
    simulatedProb,
    theoreticalProb: theo,
    difference: Math.abs(theo - simulatedProb),
    derangementCount: derangementIterativeO1(n),
  };
}

export interface BenchmarkRow {
  n: number;
  bruteForceMs: number | null;
  recursiveMs: number | null;
  memoizationMs: number;
  iterativeTableMs: number;
  iterativeO1Ms: number;
  inclusionExclusionMs: number;
  secretSantaMs: number;
  recursiveCalls: number;
  memoCalls: number;
  iterativeOps: number;
  secretSantaExpectedOps: number;
  secretSantaAttempts: number;
  bruteForceOps: number | null;
  memoryMemoUnits: number;
  memoryTableUnits: number;
  memoryO1Units: number;
  memoryInclusionUnits: number;
  memorySecretSantaUnits: number;
}

export interface NotebookSmallBenchmarkRow {
  n: number;
  recursiveSec: number;
  recursiveCalls: number;
  memoSec: number;
  iterativeTableSec: number;
  iterativeO1Sec: number;
}

export interface NotebookLargeBenchmarkRow {
  n: number;
  memoSec: number;
  iterativeTableSec: number;
  iterativeO1Sec: number;
  inclusionExclusionSec: number;
}

export const NOTEBOOK_SMALL_BENCHMARKS: NotebookSmallBenchmarkRow[] = [
  { n: 5, recursiveSec: 0.00000427, recursiveCalls: 15, memoSec: 0.00000313, iterativeTableSec: 0.00000128, iterativeO1Sec: 0.00000085 },
  { n: 10, recursiveSec: 0.00003593, recursiveCalls: 177, memoSec: 0.00000874, iterativeTableSec: 0.00000299, iterativeO1Sec: 0.00000194 },
  { n: 15, recursiveSec: 0.00052942, recursiveCalls: 1973, memoSec: 0.00001138, iterativeTableSec: 0.00000414, iterativeO1Sec: 0.00000307 },
  { n: 20, recursiveSec: 0.0065776, recursiveCalls: 21891, memoSec: 0.00001845, iterativeTableSec: 0.00000597, iterativeO1Sec: 0.00000436 },
  { n: 22, recursiveSec: 0.01624964, recursiveCalls: 57313, memoSec: 0.00002132, iterativeTableSec: 0.00000687, iterativeO1Sec: 0.00000481 },
  { n: 25, recursiveSec: 0.08392487, recursiveCalls: 242785, memoSec: 0.00001884, iterativeTableSec: 0.00000649, iterativeO1Sec: 0.0000047 },
  { n: 28, recursiveSec: 0.15839251, recursiveCalls: 1028457, memoSec: 0.0000123, iterativeTableSec: 0.00000446, iterativeO1Sec: 0.000003 },
];

export const NOTEBOOK_LARGE_BENCHMARKS: NotebookLargeBenchmarkRow[] = [
  { n: 100, memoSec: 0.00004561, iterativeTableSec: 0.00001709, iterativeO1Sec: 0.00001302, inclusionExclusionSec: 0.00003871 },
  { n: 200, memoSec: 0.00009435, iterativeTableSec: 0.00003999, iterativeO1Sec: 0.00003172, inclusionExclusionSec: 0.00011874 },
  { n: 400, memoSec: 0.00026948, iterativeTableSec: 0.00011843, iterativeO1Sec: 0.0000988, inclusionExclusionSec: 0.00046198 },
  { n: 600, memoSec: 0.00048182, iterativeTableSec: 0.00024857, iterativeO1Sec: 0.00020816, inclusionExclusionSec: 0.00100834 },
  { n: 800, memoSec: 0.00077351, iterativeTableSec: 0.00041394, iterativeO1Sec: 0.00034969, inclusionExclusionSec: 0.00173582 },
  { n: 900, memoSec: 0.00087138, iterativeTableSec: 0.00052094, iterativeO1Sec: 0.0004274, inclusionExclusionSec: 0.00220708 },
];

function measureMinMs(fn: () => void, repeats = 5): number {
  let best = Infinity;
  for (let r = 0; r < repeats; r++) {
    const start = performance.now();
    fn();
    const elapsed = performance.now() - start;
    if (elapsed < best) best = elapsed;
  }
  return Number(Math.max(best, 0.0002).toFixed(5));
}

function measureSecretSantaFast(n: number): { ms: number; attempts: number } {
  const safeN = Math.max(2, n);
  const arr = Array.from({ length: safeN }, (_, i) => i);
  let bestMs = Infinity;
  let lastAttempts = 1;

  for (let r = 0; r < 3; r++) {
    const start = performance.now();
    let attempts = 0;
    while (true) {
      attempts++;
      for (let i = safeN - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      let valid = true;
      for (let i = 0; i < safeN; i++) {
        if (arr[i] === i) {
          valid = false;
          break;
        }
      }
      if (valid) break;
    }
    const elapsed = performance.now() - start;
    if (elapsed < bestMs) {
      bestMs = elapsed;
      lastAttempts = attempts;
    }
  }

  return {
    ms: Number(Math.max(bestMs, 0.0002).toFixed(5)),
    attempts: lastAttempts,
  };
}

export function benchmarkAtN(n: number): BenchmarkRow {
  const bruteForceMs =
    n <= 7 ? measureMinMs(() => derangementBruteForce(n), 2) : null;
  const recursiveMs =
    n <= 20 ? measureMinMs(() => derangementRecursive(n), 3) : null;
  const memoizationMs = measureMinMs(() => derangementMemo(n), 5);
  const iterativeTableMs = measureMinMs(() => derangementIterativeTable(n), 5);
  const iterativeO1Ms = measureMinMs(() => derangementIterativeO1(n), 5);
  const inclusionExclusionMs = measureMinMs(
    () => derangementInclusionExclusion(n),
    5
  );
  const santaBench = measureSecretSantaFast(n);

  // Theoretical call counts & operations
  let recursiveCalls = 1;
  if (n <= 22) {
    recursiveCalls = derangementRecursive(n).calls;
  } else {
    // Exact recurrence for T(n) = T(n-1) + T(n-2) + 1
    let a = 1;
    let b = 1;
    for (let i = 2; i <= n; i++) {
      const c = a + b + 1;
      a = b;
      b = c;
    }
    recursiveCalls = b;
  }

  const memoCalls = n <= 1 ? 1 : 2 * n - 1;
  const iterativeOps = Math.max(1, n);
  // Expected ~e ≈ 2.718 attempts, each performing ~n swaps/checks
  const secretSantaExpectedOps = Math.max(2, Math.round(Math.E * Math.max(2, n)));
  let bruteForceOps: number | null = null;
  if (n <= 10) {
    let fact = 1;
    for (let i = 2; i <= n; i++) fact *= i;
    bruteForceOps = Math.max(1, n) * fact;
  }

  return {
    n,
    bruteForceMs,
    recursiveMs,
    memoizationMs,
    iterativeTableMs,
    iterativeO1Ms,
    inclusionExclusionMs,
    secretSantaMs: santaBench.ms,
    recursiveCalls,
    memoCalls,
    iterativeOps,
    secretSantaExpectedOps,
    secretSantaAttempts: santaBench.attempts,
    bruteForceOps,
    memoryMemoUnits: Math.max(1, n + 1) * 2, // cache + stack
    memoryTableUnits: Math.max(1, n + 1), // DP array
    memoryO1Units: 3, // prev2, prev1, curr
    memoryInclusionUnits: 3, // total, term, k
    memorySecretSantaUnits: Math.max(2, n), // copy array penerima[0..n-1]
  };
}

export function getRecommendedAlgorithm(n: number): {
  bestId: AlgorithmId;
  headline: string;
  explanation: string;
} {
  if (n <= 5) {
    return {
      bestId: 'iterative-o1',
      headline: `Untuk n = ${n}, Iteratif O(1) paling hemat memori untuk D(n), sedangkan Rejection Sampling instan untuk undian nyata.`,
      explanation: `Pada n = ${n}, Brute Force (${Number(factorial(n))} permutasi) dan Rekursif Murni masih cepat. Iteratif O(1) unggul menghitung D(${n}) dengan 3 variabel konstan, sementara undian Secret Santa (Rejection Sampling) menemukan 1 pasangan valid rata-rata dalam ~2.72 acakan.`,
    };
  }
  if (n <= 20) {
    return {
      bestId: 'iterative-o1',
      headline: `Untuk n = ${n}, Iteratif Dua Variabel O(1) terbaik menghitung D(n); Secret Santa Rejection Sampling tetap O(n) untuk pengundian.`,
      explanation: `Pada n = ${n}, Brute Force tidak layak dan Rekursif Murni melonjak ~${Math.round(Math.pow(PHI, n)).toLocaleString('id-ID')} panggilan. Iteratif O(1) menghitung D(${n}) dalam ${n - 1} iterasi, dan undian Secret Santa rata-rata tetap selesai dalam ~2.72 percobaan acak.`,
    };
  }
  return {
    bestId: 'iterative-o1',
    headline: `Untuk n = ${n}, wajib pakai Iteratif O(1) untuk D(n) (bebas Stack Overflow) dan Rejection Sampling untuk membangkitkan undian.`,
    explanation: `Pada n = ${n}, Rekursif Murni meledak secara eksponensial dan Memoization berisiko RecursionError pada n ribuan. Kombinasi Iteratif O(1) untuk menghitung jumlah cara D(${n}) dan Rejection Sampling O(n) untuk mengundi peserta adalah standar terbaik.`,
  };
}
