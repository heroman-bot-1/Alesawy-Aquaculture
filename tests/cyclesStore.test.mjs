import test from 'node:test';
import assert from 'node:assert/strict';
import { createCycle, loadCycles, saveCycle, updateCycle, deleteCycle, exportCycles, importCycles, summarizeCycles } from '../src/core/cyclesStore.mjs';

function memoryStorage() {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
}
const valid = { farmName: 'مزرعة النور', siteName: 'الموقع 1', unitName: 'حوض 4', speciesId: 'oreochromis-niloticus', stage: 'growout', system: 'pond', stockingDate: '2026-03-01', initialStock: 12000, initialMeanWeightG: 20 };

test('cycle requires identity fields and positive initial stock', () => {
  assert.throws(() => createCycle({ ...valid, initialStock: 0 }), /أكبر من صفر/);
  assert.throws(() => createCycle({ ...valid, farmName: '' }), /farmName/);
});
test('cycle validates dates and status', () => {
  assert.throws(() => createCycle({ ...valid, plannedHarvestDate: '2026-02-01' }), /يسبق/);
  assert.throws(() => createCycle({ ...valid, status: 'unknown' }), /غير معروفة/);
});
test('cycle create, update and delete persist', () => {
  const storage = memoryStorage();
  const cycle = saveCycle(valid, storage);
  assert.equal(loadCycles(storage).length, 1);
  const updated = updateCycle(cycle.id, { status: 'harvested' }, storage);
  assert.equal(updated.status, 'harvested');
  assert.equal(deleteCycle(cycle.id, storage).length, 0);
});
test('cycle backup restores validated records', () => {
  const storage = memoryStorage();
  saveCycle(valid, storage);
  const backup = exportCycles(storage);
  const target = memoryStorage();
  assert.equal(importCycles(backup, target).length, 1);
  assert.throws(() => importCycles('{"schema":"wrong","records":[]}', target), /غير متوافق/);
});
test('cycle summary links operations and calculates latest biomass', () => {
  const cycle = createCycle({ ...valid, id: 'c1' });
  const summary = summarizeCycles([cycle], [
    { cycleId: 'c1', recordedAt: '2026-03-02', mortalityCount: 5, stockCount: 11995, meanWeightG: 30 },
    { cycleId: 'c1', recordedAt: '2026-03-03', mortalityCount: 2, stockCount: 11993, meanWeightG: 35 }
  ])[0];
  assert.equal(summary.linkedRecords, 2);
  assert.equal(summary.recordedMortality, 7);
  assert.equal(summary.latestBiomassKg, 419.755);
});
