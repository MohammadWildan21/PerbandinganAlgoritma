import test from 'node:test';
import assert from 'node:assert/strict';
import {
  derangementBruteForce,
  derangementRecursive,
  derangementMemo,
  derangementIterativeTable,
  derangementIterativeO1,
  derangementInclusionExclusion,
  factorial,
  theoreticalProbability,
  runSecretSantaRejectionSampling,
  runMonteCarloSimulation,
  benchmarkAtN,
} from './derangement';
import {
  generateBruteForceTrace,
  generateRecursionTrace,
  generateDPTableTrace,
  generateIterativeO1Trace,
  generateInclusionExclusionTrace,
  generateSecretSantaTrace,
} from './traces';

const EXPECTED_VALUES: Array<[number, bigint]> = [
  [0, 1n],
  [1, 0n],
  [2, 1n],
  [3, 2n],
  [4, 9n],
  [5, 44n],
  [6, 265n],
  [7, 1854n],
  [8, 14833n],
  [9, 133496n],
  [10, 1334961n],
];

test('All 6 algorithms match exact expected D(n) values for n = 0..9', () => {
  for (const [n, expected] of EXPECTED_VALUES.slice(0, 10)) {
    assert.equal(derangementBruteForce(n), expected, `Brute force failed at n=${n}`);
    assert.equal(derangementRecursive(n).value, expected, `Recursive failed at n=${n}`);
    assert.equal(derangementMemo(n).value, expected, `Memoization failed at n=${n}`);
    assert.equal(derangementIterativeTable(n).value, expected, `DP table failed at n=${n}`);
    assert.equal(derangementIterativeO1(n), expected, `Iterative O(1) failed at n=${n}`);
    assert.equal(derangementInclusionExclusion(n), expected, `Inclusion-Exclusion failed at n=${n}`);
  }
});

test('Efficient algorithms match exact D(20) from notebook', () => {
  const expected20 = 895014631192902121n;
  assert.equal(derangementMemo(20).value, expected20);
  assert.equal(derangementIterativeTable(20).value, expected20);
  assert.equal(derangementIterativeO1(20), expected20);
  assert.equal(derangementInclusionExclusion(20), expected20);
});

test('Naive recursive call counts match notebook empirical counts', () => {
  assert.equal(derangementRecursive(5).calls, 15);
  assert.equal(derangementRecursive(10).calls, 177);
  assert.equal(derangementRecursive(15).calls, 1973);
});

test('Theoretical probability converges toward 1/e', () => {
  const invE = 1 / Math.E;
  assert.ok(Math.abs(theoreticalProbability(2) - 0.5) < 1e-9);
  assert.ok(Math.abs(theoreticalProbability(10) - invE) < 1e-5);
  assert.ok(Math.abs(theoreticalProbability(20) - invE) < 1e-12);
});

test('Secret Santa rejection sampling always guarantees no fixed points', () => {
  const participants = ['Alice', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fajar'];
  for (let run = 0; run < 20; run++) {
    const res = runSecretSantaRejectionSampling(participants);
    assert.equal(res.assignments.length, participants.length);
    assert.ok(res.attempts >= 1);
    assert.equal(res.validDerangements, 265n);
    assert.equal(res.totalPermutations, factorial(6));
    for (const pair of res.assignments) {
      assert.notEqual(pair.giver, pair.receiver, `${pair.giver} drew themselves!`);
    }
  }
});

test('Monte Carlo simulation approximates theoretical probability within tolerance', () => {
  const sim = runMonteCarloSimulation(6, 5000);
  assert.equal(sim.trials, 5000);
  assert.ok(sim.difference < 0.05);
});

test('Trace generators produce exact end states for all 6 algorithms', () => {
  const bf = generateBruteForceTrace(4);
  const bfLast = bf.steps[bf.steps.length - 1];
  assert.equal(bfLast.checkedCount, 24);
  assert.equal(bfLast.validCount, 9);
  assert.equal(bfLast.invalidCount, 15);

  const rec = generateRecursionTrace(5, false);
  assert.equal(rec[rec.length - 1].callCount, 15);
  assert.equal(rec[rec.length - 1].nodes[0].value, '44');

  const memo = generateRecursionTrace(5, true);
  const memoLast = memo[memo.length - 1];
  assert.equal(memoLast.nodes[0].value, '44');
  assert.ok(memoLast.cacheHits > 0);

  const dp = generateDPTableTrace(5);
  assert.equal(dp[dp.length - 1].table[5], '44');

  const o1 = generateIterativeO1Trace(5);
  assert.equal(o1[o1.length - 1].prev1, '44');

  const ie = generateInclusionExclusionTrace(5);
  assert.equal(ie[ie.length - 1].runningTotal, '44');
});

test('Secret Santa step trace covers init, shuffle, element checks, and accept with stacked attempts', () => {
  const participants = ['Alice', 'Budi', 'Citra', 'Dewi', 'Eka', 'Fajar'];
  const draw = runSecretSantaRejectionSampling(participants);
  const trace = generateSecretSantaTrace(draw);
  assert.ok(trace.length >= participants.length + 3);
  assert.equal(trace[0].phase, 'init');
  const finalStep = trace[trace.length - 1];
  assert.equal(finalStep.phase, 'accept');
  assert.equal(finalStep.attemptNumber, draw.attempts);
  assert.equal(finalStep.passedIndices.length, participants.length);
  assert.equal(finalStep.fixedPointIndices.length, 0);
  assert.equal(finalStep.attemptHistoryRows.length, draw.attemptHistory.length);
});

test('Benchmark runner returns valid metrics for n=5 and n=100 including Secret Santa', () => {
  const b5 = benchmarkAtN(5);
  assert.equal(b5.recursiveCalls, 15);
  assert.ok(b5.bruteForceMs !== null);
  assert.ok(b5.secretSantaMs > 0);
  assert.ok(b5.secretSantaExpectedOps >= 10);
  const b100 = benchmarkAtN(100);
  assert.equal(b100.bruteForceMs, null);
  assert.equal(b100.recursiveMs, null);
  assert.ok(b100.iterativeO1Ms > 0);
  assert.ok(b100.secretSantaMs > 0);
});
