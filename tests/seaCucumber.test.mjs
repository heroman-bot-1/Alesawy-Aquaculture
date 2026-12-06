import test from 'node:test';
import assert from 'node:assert/strict';
import { sandfishProfile, getSandfishParameter } from '../src/core/seaCucumber.mjs';

test('sandfish profile is marine and taxonomically distinct from finfish/shrimp', () => {
  assert.equal(sandfishProfile.scientificName, 'Holothuria scabra');
  assert.equal(sandfishProfile.waterType, 'marine');
  assert.equal(sandfishProfile.taxonGroup, 'other');
});

test('hatchery reference ranges are stage-scoped', () => {
  assert.equal(getSandfishParameter('temperature').stage, 'larval_rearing');
  assert.equal(getSandfishParameter('temperature').reference, '26–30');
  assert.equal(getSandfishParameter('temperature_incubation').reference, '27–29');
  assert.equal(getSandfishParameter('salinity').reference, '28–33');
});

test('unknown and unvalidated values are not silently converted to numeric targets', () => {
  assert.equal(getSandfishParameter('pH').reference, 'monitor');
  assert.equal(getSandfishParameter('dissolved_oxygen').evidence, 'trial_required');
  assert.equal(getSandfishParameter('not-a-parameter'), null);
});
