import test from 'node:test';
import assert from 'node:assert/strict';
import { speciesRegistry } from '../src/core/speciesRegistry.mjs';

test('keeps the 24 species/groups from the reference selector and adds sandfish sea cucumber', () => {
  assert.equal(speciesRegistry.length, 25);
  assert.equal(speciesRegistry.filter(s => s.scientificName === 'Holothuria scabra').length, 1);
  assert.ok(speciesRegistry.some(s => s.scientificName === 'Oreochromis niloticus'));
  assert.ok(speciesRegistry.some(s => s.scientificName === 'Litopenaeus vannamei'));
});

test('water compatibility and taxonomy categories are explicit', () => {
  assert.ok(speciesRegistry.every(s => ['freshwater','brackish','marine'].includes(s.waterCompatibility)));
  assert.ok(speciesRegistry.every(s => ['finfish','shrimp','other'].includes(s.taxonGroup)));
});
