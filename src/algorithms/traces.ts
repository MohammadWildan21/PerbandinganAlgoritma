import { AlgorithmId, SecretSantaResult, factorial } from './derangement';

// A. Brute Force Steps
export interface BruteForceStep {
  stepIndex: number;
  permutation: number[];
  status: 'checking' | 'valid' | 'invalid';
  fixedIndices: number[];
  checkedCount: number;
  validCount: number;
  invalidCount: number;
  description: string;
}

export function generateBruteForceTrace(n: number, maxPerms = 120): {
  steps: BruteForceStep[];
  truncated: boolean;
  totalPermutations: number;
} {
  if (n === 0) {
    return {
      steps: [
        {
          stepIndex: 0,
          permutation: [],
          status: 'valid',
          fixedIndices: [],
          checkedCount: 1,
          validCount: 1,
          invalidCount: 0,
          description: 'n = 0 memiliki 1 permutasi kosong yang valid sebagai derangement: D(0) = 1.',
        },
      ],
      truncated: false,
      totalPermutations: 1,
    };
  }

  const steps: BruteForceStep[] = [];
  const arr = Array.from({ length: n }, (_, i) => i + 1); // 1-indexed for clarity
  const c = new Array<number>(n).fill(0);

  let totalPermutations = 1;
  for (let k = 2; k <= n; k++) totalPermutations *= k;

  let checkedCount = 0;
  let validCount = 0;
  let invalidCount = 0;
  let permsProcessed = 0;
  let truncated = false;

  const emitPerm = (perm: number[]) => {
    if (permsProcessed >= maxPerms) {
      truncated = true;
      return;
    }
    permsProcessed++;
    const snap = [...perm];
    const fixedIndices: number[] = [];
    for (let i = 0; i < snap.length; i++) {
      if (snap[i] === i + 1) fixedIndices.push(i);
    }

    // Step 1: Checking
    steps.push({
      stepIndex: steps.length,
      permutation: snap,
      status: 'checking',
      fixedIndices: [],
      checkedCount,
      validCount,
      invalidCount,
      description: `Memeriksa permutasi (${snap.join(', ')}): cek apakah ada elemen π(i) = i.`,
    });

    checkedCount++;
    if (fixedIndices.length === 0) {
      validCount++;
      steps.push({
        stepIndex: steps.length,
        permutation: snap,
        status: 'valid',
        fixedIndices: [],
        checkedCount,
        validCount,
        invalidCount,
        description: `Valid! Tidak ada peserta mendapat dirinya sendiri pada (${snap.join(', ')}). Total valid = ${validCount}.`,
      });
    } else {
      invalidCount++;
      const fixedNames = fixedIndices.map((idx) => `posisi ${idx + 1} = ${snap[idx]}`).join(', ');
      steps.push({
        stepIndex: steps.length,
        permutation: snap,
        status: 'invalid',
        fixedIndices,
        checkedCount,
        validCount,
        invalidCount,
        description: `Tidak valid! Ditemukan titik tetap pada ${fixedNames}.`,
      });
    }
  };

  emitPerm(arr);

  let i = 0;
  while (i < n && !truncated) {
    if (c[i] < i) {
      if (i % 2 === 0) {
        [arr[0], arr[i]] = [arr[i], arr[0]];
      } else {
        [arr[c[i]], arr[i]] = [arr[i], arr[c[i]]];
      }
      emitPerm(arr);
      c[i]++;
      i = 0;
    } else {
      c[i] = 0;
      i++;
    }
  }

  return { steps, truncated, totalPermutations };
}

// B & C. Recursion Tree Steps (Naive & Memoized)
export type TreeNodeStatus = 'pending' | 'active' | 'cache-hit' | 'cache-miss' | 'computed';

export interface TreeNode {
  id: string;
  n: number;
  parentId: string | null;
  depth: number;
  status: TreeNodeStatus;
  value: string | null;
  isDuplicate: boolean;
  formulaText: string;
}

export interface CacheEntry {
  n: number;
  value: string | null;
  hits: number;
  status: 'empty' | 'miss' | 'stored' | 'hit';
}

export interface RecursionTraceStep {
  stepIndex: number;
  nodes: TreeNode[];
  activeNodeId: string | null;
  callCount: number;
  cacheHits: number;
  cacheMisses: number;
  cacheTable: CacheEntry[];
  description: string;
}

export function generateRecursionTrace(
  n: number,
  useMemo: boolean
): RecursionTraceStep[] {
  const safeN = useMemo ? Math.min(n, 10) : Math.min(n, 6);
  const steps: RecursionTraceStep[] = [];
  const allNodes: Map<string, TreeNode> = new Map();
  const seenValues = new Set<number>();
  const cache = new Map<number, bigint>();
  const cacheHitsPerKey = new Map<number, number>();

  let nodeSeq = 0;
  let callCount = 0;
  let cacheHits = 0;
  let cacheMisses = 0;

  const buildCacheTable = (highlightN?: number, highlightStatus?: CacheEntry['status']): CacheEntry[] => {
    const entries: CacheEntry[] = [];
    for (let k = 0; k <= safeN; k++) {
      const hasVal = cache.has(k);
      let status: CacheEntry['status'] = hasVal ? 'stored' : 'empty';
      if (highlightN === k && highlightStatus) {
        status = highlightStatus;
      }
      entries.push({
        n: k,
        value: hasVal ? cache.get(k)!.toString() : null,
        hits: cacheHitsPerKey.get(k) ?? 0,
        status,
      });
    }
    return entries;
  };

  const snapshot = (
    activeNodeId: string | null,
    description: string,
    highlightCacheN?: number,
    highlightCacheStatus?: CacheEntry['status']
  ) => {
    steps.push({
      stepIndex: steps.length,
      nodes: Array.from(allNodes.values()).map((nd) => ({ ...nd })),
      activeNodeId,
      callCount,
      cacheHits,
      cacheMisses,
      cacheTable: useMemo ? buildCacheTable(highlightCacheN, highlightCacheStatus) : [],
      description,
    });
  };

  function visit(k: number, parentId: string | null, depth: number): bigint {
    const id = `node-${nodeSeq++}`;
    callCount++;
    const isDuplicate = seenValues.has(k);
    seenValues.add(k);

    const node: TreeNode = {
      id,
      n: k,
      parentId,
      depth,
      status: 'active',
      value: null,
      isDuplicate,
      formulaText: k <= 1 ? `Base case D(${k})` : `(${k}-1) × [D(${k - 1}) + D(${k - 2})]`,
    };
    allNodes.set(id, node);

    if (useMemo && cache.has(k)) {
      cacheHits++;
      cacheHitsPerKey.set(k, (cacheHitsPerKey.get(k) ?? 0) + 1);
      const cachedVal = cache.get(k)!;
      node.status = 'cache-hit';
      node.value = cachedVal.toString();
      snapshot(
        id,
        `Cache HIT untuk D(${k})! Nilai ${cachedVal.toString()} langsung diambil dari cache tanpa rekursi ulang.`,
        k,
        'hit'
      );
      return cachedVal;
    }

    if (useMemo) {
      cacheMisses++;
      node.status = 'cache-miss';
      snapshot(
        id,
        `Cache MISS untuk D(${k}). Belum ada di cache, memulai perhitungan...`,
        k,
        'miss'
      );
    } else {
      snapshot(
        id,
        isDuplicate
          ? `Memanggil D(${k}) (submasalah berulang! Dihitung ulang dari awal).`
          : `Memanggil D(${k}).`
      );
    }

    let result: bigint;
    if (k === 0) {
      result = 1n;
    } else if (k === 1) {
      result = 0n;
    } else {
      node.status = 'pending';
      const v1 = visit(k - 1, id, depth + 1);
      const v2 = visit(k - 2, id, depth + 1);
      result = BigInt(k - 1) * (v1 + v2);
      node.status = 'active';
      node.formulaText = `${k - 1} × (${v1.toString()} + ${v2.toString()}) = ${result.toString()}`;
    }

    if (useMemo) {
      cache.set(k, result);
    }
    node.status = 'computed';
    node.value = result.toString();

    snapshot(
      id,
      useMemo
        ? `D(${k}) = ${result.toString()} selesai dihitung dan disimpan ke cache[${k}].`
        : `D(${k}) = ${result.toString()} selesai dihitung dan dikembalikan ke pemanggil.`,
      useMemo ? k : undefined,
      useMemo ? 'stored' : undefined
    );

    return result;
  }

  visit(safeN, null, 0);
  return steps;
}

// D. Iterative DP Table Steps
export interface DPTableStep {
  stepIndex: number;
  table: Array<string | null>;
  currentIndex: number | null;
  depIndex1: number | null; // i - 1
  depIndex2: number | null; // i - 2
  formulaText: string;
  description: string;
}

export function generateDPTableTrace(n: number): DPTableStep[] {
  const safeN = Math.max(0, Math.min(n, 20));
  const steps: DPTableStep[] = [];
  const table: Array<bigint | null> = new Array(safeN + 1).fill(null);

  const toStrTable = () => table.map((v) => (v === null ? null : v.toString()));

  table[0] = 1n;
  steps.push({
    stepIndex: 0,
    table: toStrTable(),
    currentIndex: 0,
    depIndex1: null,
    depIndex2: null,
    formulaText: 'D[0] = 1',
    description: 'Inisialisasi kasus dasar pertama: D[0] = 1 (1 cara menyusun himpunan kosong).',
  });

  if (safeN >= 1) {
    table[1] = 0n;
    steps.push({
      stepIndex: 1,
      table: toStrTable(),
      currentIndex: 1,
      depIndex1: null,
      depIndex2: null,
      formulaText: 'D[1] = 0',
      description: 'Inisialisasi kasus dasar kedua: D[1] = 0 (1 peserta pasti mendapat dirinya sendiri).',
    });
  }

  for (let i = 2; i <= safeN; i++) {
    const v1 = table[i - 1]!;
    const v2 = table[i - 2]!;
    const curr = BigInt(i - 1) * (v1 + v2);

    // Highlight read phase
    steps.push({
      stepIndex: steps.length,
      table: toStrTable(),
      currentIndex: i,
      depIndex1: i - 1,
      depIndex2: i - 2,
      formulaText: `D[${i}] = (${i} - 1) × (D[${i - 1}] + D[${i - 2}]) = ${i - 1} × (${v1.toString()} + ${v2.toString()})`,
      description: `Iterasi i = ${i}: membaca D[${i - 1}] = ${v1.toString()} dan D[${i - 2}] = ${v2.toString()}.`,
    });

    table[i] = curr;
    steps.push({
      stepIndex: steps.length,
      table: toStrTable(),
      currentIndex: i,
      depIndex1: i - 1,
      depIndex2: i - 2,
      formulaText: `D[${i}] = ${curr.toString()}`,
      description: `Menyimpan hasil D[${i}] = ${curr.toString()} ke dalam tabel DP.`,
    });
  }

  return steps;
}

// E. Iterative Two-Variable O(1) Steps
export interface IterativeO1Step {
  stepIndex: number;
  i: number;
  prev2: string;
  prev1: string;
  curr: string | null;
  phase: 'init' | 'compute' | 'shift' | 'done';
  formulaText: string;
  description: string;
}

export function generateIterativeO1Trace(n: number): IterativeO1Step[] {
  const safeN = Math.max(0, Math.min(n, 20));
  const steps: IterativeO1Step[] = [];

  if (safeN === 0) {
    return [
      {
        stepIndex: 0,
        i: 0,
        prev2: '1',
        prev1: '0',
        curr: '1',
        phase: 'done',
        formulaText: 'D(0) = 1',
        description: 'Kasus dasar n = 0 langsung mengembalikan 1 dengan ruang O(1).',
      },
    ];
  }

  if (safeN === 1) {
    return [
      {
        stepIndex: 0,
        i: 1,
        prev2: '1',
        prev1: '0',
        curr: '0',
        phase: 'done',
        formulaText: 'D(1) = 0',
        description: 'Kasus dasar n = 1 langsung mengembalikan 0 dengan ruang O(1).',
      },
    ];
  }

  let prev2 = 1n;
  let prev1 = 0n;

  steps.push({
    stepIndex: 0,
    i: 1,
    prev2: prev2.toString(),
    prev1: prev1.toString(),
    curr: null,
    phase: 'init',
    formulaText: 'prev2 = D(0) = 1, prev1 = D(1) = 0',
    description: 'Inisialisasi hanya 2 variabel di memori: prev2 = 1 dan prev1 = 0.',
  });

  for (let i = 2; i <= safeN; i++) {
    const curr = BigInt(i - 1) * (prev1 + prev2);
    steps.push({
      stepIndex: steps.length,
      i,
      prev2: prev2.toString(),
      prev1: prev1.toString(),
      curr: curr.toString(),
      phase: 'compute',
      formulaText: `curr = (${i} - 1) × (${prev1.toString()} + ${prev2.toString()}) = ${curr.toString()}`,
      description: `Iterasi i = ${i}: menghitung curr = ${curr.toString()} dari prev1 dan prev2.`,
    });

    prev2 = prev1;
    prev1 = curr;
    steps.push({
      stepIndex: steps.length,
      i,
      prev2: prev2.toString(),
      prev1: prev1.toString(),
      curr: curr.toString(),
      phase: i === safeN ? 'done' : 'shift',
      formulaText: `prev2 ← ${prev2.toString()}, prev1 ← ${prev1.toString()}`,
      description:
        i === safeN
          ? `Geser variabel selesai! Hasil akhir D(${safeN}) = prev1 = ${prev1.toString()}.`
          : `Geser jendela memori: prev2 mengambil nilai prev1 lama, prev1 mengambil curr (${curr.toString()}).`,
    });
  }

  return steps;
}

// F. Inclusion-Exclusion Steps
export interface InclusionExclusionStep {
  stepIndex: number;
  k: number;
  n: number;
  nFactorial: string;
  kFactorial: string;
  sign: 1 | -1;
  fractionValue: string;
  signedTerm: string;
  runningTotal: string;
  history: Array<{
    k: number;
    sign: 1 | -1;
    term: string;
    runningTotal: string;
  }>;
  description: string;
}

export function generateInclusionExclusionTrace(n: number): InclusionExclusionStep[] {
  const safeN = Math.max(0, Math.min(n, 15));
  const steps: InclusionExclusionStep[] = [];
  const nFact = factorial(safeN);
  let term = nFact;
  let total = 0n;
  const history: InclusionExclusionStep['history'] = [];

  for (let k = 0; k <= safeN; k++) {
    const sign: 1 | -1 = k % 2 === 0 ? 1 : -1;
    const signedTermVal = sign === 1 ? term : -term;
    total += signedTermVal;
    const kFact = factorial(k);

    history.push({
      k,
      sign,
      term: term.toString(),
      runningTotal: total.toString(),
    });

    steps.push({
      stepIndex: steps.length,
      k,
      n: safeN,
      nFactorial: nFact.toString(),
      kFactorial: kFact.toString(),
      sign,
      fractionValue: term.toString(),
      signedTerm: `${sign === 1 ? '+' : '-'}${term.toString()}`,
      runningTotal: total.toString(),
      history: history.map((h) => ({ ...h })),
      description: `Suku k = ${k}: tanda (-1)^${k} = ${sign === 1 ? '+1' : '-1'}, nilai ${safeN}!/${k}! = ${term.toString()}, total sementara = ${total.toString()}.`,
    });

    if (k < safeN) {
      term = term / BigInt(k + 1);
    }
  }

  return steps;
}

// G. Secret Santa Rejection Sampling Steps (undian_secret_santa)
export type SecretSantaPhase = 'init' | 'shuffle' | 'check-element' | 'reject' | 'accept';

export interface SecretSantaAttemptSnapshot {
  attemptNumber: number;
  receivers: string[];
  checkedCount: number;
  fixedPointIndices: number[];
  status: 'shuffling' | 'checking' | 'rejected' | 'accepted';
}

export interface SecretSantaTraceStep {
  stepIndex: number;
  phase: SecretSantaPhase;
  attemptNumber: number;
  checkIndex: number | null;
  participants: string[];
  receivers: string[];
  passedIndices: number[];
  fixedPointIndices: number[];
  attemptHistoryRows: SecretSantaAttemptSnapshot[];
  totalAttemptsNeeded: number;
  description: string;
}

export function generateSecretSantaTrace(result: SecretSantaResult): SecretSantaTraceStep[] {
  const { participants, attemptHistory, attempts } = result;
  const n = participants.length;
  const steps: SecretSantaTraceStep[] = [];
  const accumulatedRows: SecretSantaAttemptSnapshot[] = [];

  // Step 0: Initialization (percobaan = 0)
  steps.push({
    stepIndex: 0,
    phase: 'init',
    attemptNumber: 0,
    checkIndex: null,
    participants: [...participants],
    receivers: [],
    passedIndices: [],
    fixedPointIndices: [],
    attemptHistoryRows: [],
    totalAttemptsNeeded: attempts,
    description: `Inisialisasi undian_secret_santa dengan n = ${n} peserta (n >= 2 valid) dan percobaan = 0.`,
  });

  for (let aIdx = 0; aIdx < attemptHistory.length; aIdx++) {
    const att = attemptHistory[aIdx];

    // Update or append attempt row in stacked history
    const activeRow: SecretSantaAttemptSnapshot = {
      attemptNumber: att.attemptNumber,
      receivers: [...att.receivers],
      checkedCount: 0,
      fixedPointIndices: [],
      status: 'shuffling',
    };
    accumulatedRows.push(activeRow);

    // Phase 1: Shuffle (percobaan += 1, random.shuffle(penerima))
    steps.push({
      stepIndex: steps.length,
      phase: 'shuffle',
      attemptNumber: att.attemptNumber,
      checkIndex: null,
      participants: [...participants],
      receivers: [...att.receivers],
      passedIndices: [],
      fixedPointIndices: [],
      attemptHistoryRows: accumulatedRows.map((r) => ({
        ...r,
        receivers: [...r.receivers],
        fixedPointIndices: [...r.fixedPointIndices],
      })),
      totalAttemptsNeeded: attempts,
      description: `Percobaan #${att.attemptNumber}: mengacak salinan daftar penerima dengan random.shuffle(penerima).`,
    });

    // Phase 2: Check peserta[i] != penerima[i] element by element until fixed point or full pass
    const passedIndices: number[] = [];
    const fixedSoFar: number[] = [];
    let failedAt: number | null = null;

    for (let i = 0; i < n; i++) {
      const same = participants[i] === att.receivers[i];
      if (same) {
        fixedSoFar.push(i);
      } else {
        passedIndices.push(i);
      }

      activeRow.status = 'checking';
      activeRow.checkedCount = i + 1;
      activeRow.fixedPointIndices = [...fixedSoFar];

      steps.push({
        stepIndex: steps.length,
        phase: 'check-element',
        attemptNumber: att.attemptNumber,
        checkIndex: i,
        participants: [...participants],
        receivers: [...att.receivers],
        passedIndices: [...passedIndices],
        fixedPointIndices: [...fixedSoFar],
        attemptHistoryRows: accumulatedRows.map((r) => ({
          ...r,
          receivers: [...r.receivers],
          fixedPointIndices: [...r.fixedPointIndices],
        })),
        totalAttemptsNeeded: attempts,
        description: same
          ? `Cek i = ${i}: peserta[${i}] (${participants[i]}) == penerima[${i}] (${att.receivers[i]})! Titik tetap ditemukan.`
          : `Cek i = ${i}: peserta[${i}] (${participants[i]}) != penerima[${i}] (${att.receivers[i]}) — aman.`,
      });

      if (same) {
        failedAt = i;
        break;
      }
    }

    if (failedAt !== null) {
      activeRow.status = 'rejected';
      steps.push({
        stepIndex: steps.length,
        phase: 'reject',
        attemptNumber: att.attemptNumber,
        checkIndex: failedAt,
        participants: [...participants],
        receivers: [...att.receivers],
        passedIndices: [...passedIndices],
        fixedPointIndices: [...fixedSoFar],
        attemptHistoryRows: accumulatedRows.map((r) => ({
          ...r,
          receivers: [...r.receivers],
          fixedPointIndices: [...r.fixedPointIndices],
        })),
        totalAttemptsNeeded: attempts,
        description: `Percobaan #${att.attemptNumber} DITOLAK karena ${participants[failedAt]} mendapat dirinya sendiri. Loop while mengulang pengacakan!`,
      });
    } else {
      activeRow.status = 'accepted';
      steps.push({
        stepIndex: steps.length,
        phase: 'accept',
        attemptNumber: att.attemptNumber,
        checkIndex: null,
        participants: [...participants],
        receivers: [...att.receivers],
        passedIndices: [...passedIndices],
        fixedPointIndices: [],
        attemptHistoryRows: accumulatedRows.map((r) => ({
          ...r,
          receivers: [...r.receivers],
          fixedPointIndices: [...r.fixedPointIndices],
        })),
        totalAttemptsNeeded: attempts,
        description: `Percobaan #${att.attemptNumber} DITERIMA! Semua ${n} peserta lolos syarat peserta[i] != penerima[i]. Mengembalikan hasil undian.`,
      });
    }
  }

  return steps;
}

export function isSupportedTraceN(algo: AlgorithmId, n: number): number {
  switch (algo) {
    case 'brute-force':
      return Math.max(1, Math.min(n, 5));
    case 'recursive':
      return Math.max(0, Math.min(n, 6));
    case 'memoization':
      return Math.max(0, Math.min(n, 10));
    case 'iterative-table':
      return Math.max(0, Math.min(n, 15));
    case 'iterative-o1':
      return Math.max(0, Math.min(n, 15));
    case 'inclusion-exclusion':
      return Math.max(0, Math.min(n, 12));
  }
}
