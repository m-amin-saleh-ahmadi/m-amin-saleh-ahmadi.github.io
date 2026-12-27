'use strict';
const { performance } = require('node:perf_hooks');
const assert = require('node:assert/strict');
const { normCdf, solveFORM, solveSORM, runMonteCarlo, runImportanceSampling } =
  require('../assets/js/masa-reliability-engine.js');

const rows = [];
function measure(name, fn) {
  if (global.gc) global.gc();
  const before = process.memoryUsage().heapUsed;
  const start = performance.now();
  const result = fn();
  const elapsedMs = performance.now() - start;
  const heapDeltaBytes = process.memoryUsage().heapUsed - before;
  rows.push({ name, elapsed_ms: Number(elapsedMs.toFixed(3)),
    heap_delta_bytes: heapDeltaBytes, result });
  return result;
}

const form = measure('FORM linear benchmark (dimension=8)', () =>
  solveFORM({ dimension: 8, limitState: u => 3 - u.reduce((s, x) => s + x, 0) }));
assert.equal(form.converged, true);
assert.ok(Math.abs(form.reliability_index_beta - 3 / Math.sqrt(8)) < 1e-5);

const sorm = measure('SORM nonlinear benchmark (dimension=2)', () =>
  solveSORM({ dimension: 2, initialPoint: [1, 0],
    limitState: u => 4 - u[0] * u[0] - u[1] * u[1] }));
assert.equal(sorm.available, true);
assert.ok(Math.abs(sorm.SORM_probability_of_failure -
  normCdf(-2) / Math.sqrt(2)) < 1e-4);

const mcN = Number(process.env.MASA_BENCH_MC_SAMPLES || 150000);
const mc = measure('Crude Monte Carlo (dimension=3)', () =>
  runMonteCarlo({ dimension: 3, limitState: u => 3 - u[0] - u[1] - u[2],
    sampleCount: mcN, seed: 20261227 }));
assert.ok(Number.isFinite(mc.probability_of_failure));
assert.equal(mc.sample_count, mcN);

const isN = Number(process.env.MASA_BENCH_IS_SAMPLES || 150000);
const is = measure('Importance sampling (dimension=3)', () =>
  runImportanceSampling({ limitState: u => 3 - u[0] - u[1] - u[2],
    center: [1, 1, 1], sampleCount: isN, seed: 20261228 }));
assert.ok(Number.isFinite(is.probability_of_failure_importance_sampling));
assert.equal(is.sample_count, isN);

const totalMs = rows.reduce((s, r) => s + r.elapsed_ms, 0);
const report = {
  benchmark: 'M.A.S.A. PB-MHED reliability performance smoke',
  node: process.version, platform: process.platform, arch: process.arch,
  cpus: require('node:os').cpus().length,
  total_elapsed_ms: Number(totalMs.toFixed(3)),
  workloads: rows.map(({ name, elapsed_ms, heap_delta_bytes, result }) => ({
    name, elapsed_ms, heap_delta_bytes,
    iterations_per_second: elapsed_ms > 0 && result.sample_count
      ? Number((result.sample_count / (elapsed_ms / 1000)).toFixed(1)) : null,
    sample_count: result.sample_count ?? null,
    probability_estimate: result.probability_of_failure ??
      result.probability_of_failure_importance_sampling ??
      result.SORM_probability_of_failure ?? null
  }))
};
console.log(JSON.stringify(report, null, 2));
if (totalMs > 120000) {
  console.error('Performance smoke exceeded the broad 120 s CI guard.');
  process.exitCode = 1;
}
