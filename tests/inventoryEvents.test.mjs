import test from 'node:test';
import assert from 'node:assert/strict';
import { createInventoryEvent, saveInventoryEvent, loadInventoryEvents, calculateCycleStock, exportInventoryEvents, importInventoryEvents, deleteInventoryEvent } from '../src/core/inventoryEvents.mjs';
const mem = () => { const d = new Map(); return { getItem:k=>d.get(k)??null, setItem:(k,v)=>d.set(k,v) }; };
const cycle = { id:'c1', stockingDate:'2026-04-01', initialStock:1000 };
const ev = (type,qty,date='2026-04-02',extra={}) => ({cycleId:'c1',eventType:type,quantity:qty,eventDate:date,...extra});
test('event validates type, positive integer quantity and transfer party',()=>{
 assert.throws(()=>createInventoryEvent(ev('bad',2)),/غير معروف/);
 assert.throws(()=>createInventoryEvent(ev('mortality',0)),/موجب/);
 assert.throws(()=>createInventoryEvent(ev('transfer_out',5)),/جهة النقل/);
});
test('ledger calculates incremental stock movements without cumulative double count',()=>{
 const events=[createInventoryEvent(ev('mortality',10)),createInventoryEvent(ev('harvest',100)),createInventoryEvent(ev('stock_in',50))];
 const s=calculateCycleStock(cycle,events);
 assert.equal(s.currentStock,940); assert.equal(s.mortality,10); assert.equal(s.harvested,100); assert.equal(s.stocked,50);
});
test('save rejects missing cycle, pre-cycle date and overspending stock',()=>{
 const storage=mem(); assert.throws(()=>saveInventoryEvent(ev('mortality',1),[],storage),/غير موجودة/);
 assert.throws(()=>saveInventoryEvent(ev('mortality',1,'2026-03-31'),[cycle],storage),/يسبق/);
 assert.throws(()=>saveInventoryEvent(ev('harvest',1001),[cycle],storage),/تتجاوز/);
});
test('save, backup, restore and delete preserve validated event records',()=>{
 const a=mem(); saveInventoryEvent(ev('mortality',15),[cycle],a); saveInventoryEvent(ev('transfer_out',20,'2026-04-03',{destinationUnit:'حوض 2'}),[cycle],a);
 const backup=exportInventoryEvents(a); const b=mem(); assert.equal(importInventoryEvents(backup,[cycle],b).length,2);
 assert.equal(calculateCycleStock(cycle,loadInventoryEvents(b)).currentStock,965);
 assert.equal(deleteInventoryEvent(loadInventoryEvents(b)[0].id,b).length,1);
 assert.throws(()=>importInventoryEvents('{"schema":"wrong","records":[]}',[cycle],b),/غير متوافق/);
});
test('adjustment requires direction and supports decreases',()=>{
 assert.throws(()=>createInventoryEvent(ev('adjustment',3)),/اتجاه/);
 const s=calculateCycleStock(cycle,[createInventoryEvent(ev('adjustment',5,'2026-04-02',{adjustmentSign:'decrease'}))]);
 assert.equal(s.currentStock,995); assert.equal(s.adjustments,-5);
});
test('backdated event is rejected if it would make a later balance negative',()=>{
 const storage=mem();
 saveInventoryEvent(ev('harvest',900,'2026-04-05'),[cycle],storage);
 assert.throws(()=>saveInventoryEvent(ev('mortality',200,'2026-04-03'),[cycle],storage),/تتجاوز المخزون/);
});
