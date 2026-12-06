import test from 'node:test';
import assert from 'node:assert/strict';
import { createOperation, loadOperations, saveOperation, deleteOperation, exportOperations, importOperations } from '../src/core/operationsStore.mjs';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}}
const sample={siteName:'مزرعة تجريبية',speciesId:'holothuria-scabra',stage:'nursery',recordedAt:'2026-12-06',system:'pond',stockCount:1000,mortalityCount:4,temperatureC:28,salinityPpt:32,dissolvedOxygenMgL:6.1,ph:8.1};
test('creates validated operation record',()=>{const r=createOperation(sample);assert.equal(r.speciesId,'holothuria-scabra');assert.equal(r.temperatureC,28)});
test('requires site and stage',()=>assert.throws(()=>createOperation({...sample,siteName:''})));
test('rejects impossible mortality',()=>assert.throws(()=>createOperation({...sample,mortalityCount:1001})));
test('rejects negative numeric readings',()=>assert.throws(()=>createOperation({...sample,salinityPpt:-1})));
test('persists, deletes and restores backup',()=>{const s=storage();const r=saveOperation(sample,s);assert.equal(loadOperations(s).length,1);const backup=exportOperations(s);deleteOperation(r.id,s);assert.equal(loadOperations(s).length,0);assert.equal(importOperations(backup,s).length,1)});
test('rejects incompatible backup',()=>assert.throws(()=>importOperations('{"records":[]} ',storage())));
test('preserves optional production cycle link',()=>{const r=createOperation({...sample,cycleId:'cycle_123'});assert.equal(r.cycleId,'cycle_123')});
