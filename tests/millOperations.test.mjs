import test from 'node:test';import assert from 'node:assert/strict';
import {calculateManufacturingCost,saveManufacturingCost,loadManufacturingCosts,createExtrusionRun,createPelletQcSample,saveExtrusionRun,savePelletQcSample,exportMillData,importMillData,calculateShiftPerformance,saveShiftReport,loadShiftReports} from '../src/core/millOperations.mjs';
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}};
test('manufacturing cost accounts for energy, conversion and yield once',()=>{const r=calculateManufacturingCost({currency:'EGP',batchKg:1000,yieldPct:95,rawMaterialCostPerKg:30,energyKwhPerTon:80,electricityPricePerKwh:2,laborCostPerTon:500,maintenanceCostPerTon:300,overheadCostPerTon:400,packagingCostPerKg:.5,additiveCostPerKg:.2});assert.equal(r.estimatedSaleableOutputKg,950);assert.ok(Math.abs(r.totalCostPerSaleableOutputKg-33.7473684211)<1e-8);});
test('rejects invalid yield and missing currency',()=>{assert.throws(()=>calculateManufacturingCost({currency:'',batchKg:100,yieldPct:0,rawMaterialCostPerKg:1}));});
test('Twin Screw run stores parameters and flags reference deviations',()=>{const r=createExtrusionRun({runCode:'TS-01',runDate:'2026-12-06',lineName:'Line A',screwType:'twin_screw',operator:'Op',feedProduct:'Tilapia 3mm',feedRateKgH:5200,screwSpeedRpm:300,parameterReferences:{feedRateKgH:{min:1000,max:5000,reference:'OEM manual'}}});assert.equal(r.deviations.length,1);assert.equal(r.deviations[0].parameter,'feedRateKgH');});
test('rejects wrong screw type',()=>assert.throws(()=>createExtrusionRun({runCode:'1',runDate:'2026-01-01',lineName:'A',screwType:'single_screw',operator:'A',feedProduct:'F'})));
test('QC compares measured values only with supplied targets',()=>{const q=createPelletQcSample({sampleCode:'Q1',sampledAt:'2026-12-06',runId:'R1',productName:'Tilapia',method:'Lab',values:undefined,moisturePct:9,pdiPct:96,targets:{moisturePct:{max:10,reference:'plant spec'},pdiPct:{min:97,reference:'trial spec'}}});assert.equal(q.checks.length,2);assert.equal(q.allTargetsPass,false);});
test('save/export/import preserves extrusion traceability',()=>{const s=mem();const r=saveExtrusionRun({runCode:'R1',runDate:'2026-12-06',lineName:'A',screwType:'twin_screw',operator:'Op',feedProduct:'Tilapia'},s);savePelletQcSample({sampleCode:'Q1',sampledAt:'2026-12-06',runId:r.id,productName:'Tilapia',method:'Lab',pdiPct:95},s);const out=importMillData(exportMillData(s),mem());assert.equal(out.extrusionRuns.length,1);assert.equal(out.qcSamples[0].runId,r.id);});
test('QC with no configured target is not reported as passing',()=>{const q=createPelletQcSample({sampleCode:'Q2',sampledAt:'2026-12-06',runId:'R1',productName:'Tilapia',method:'Lab',pdiPct:95});assert.equal(q.checks.length,0);assert.equal(q.allTargetsPass,false);});
test('rejects reversed extrusion and QC target ranges',()=>{assert.throws(()=>createExtrusionRun({runCode:'R2',runDate:'2026-12-06',lineName:'A',screwType:'twin_screw',operator:'Op',feedProduct:'Feed',feedRateKgH:100,parameterReferences:{feedRateKgH:{min:200,max:100}}}));assert.throws(()=>createPelletQcSample({sampleCode:'Q3',sampledAt:'2026-12-06',runId:'R1',productName:'Feed',method:'Lab',pdiPct:90,targets:{pdiPct:{min:95,max:90}}}));});
test('persists manufacturing cost snapshots',()=>{const s=mem();const row=saveManufacturingCost({currency:'EGP',batchKg:1000,yieldPct:90,rawMaterialCostPerKg:20},s);assert.equal(loadManufacturingCosts(s).length,1);assert.equal(row.result.currency,'EGP');});
test('requires a real batch quantity and raw-material cost input',()=>{assert.throws(()=>calculateManufacturingCost({currency:'EGP',batchKg:'',yieldPct:95,rawMaterialCostPerKg:20}));assert.throws(()=>calculateManufacturingCost({currency:'EGP',batchKg:100,yieldPct:95,rawMaterialCostPerKg:''}));});

test('shift OEE uses planned time, operating time, output quality and specific energy',()=>{
 const r=calculateShiftPerformance({runCode:'R-10',lineName:'Twin A',shiftDate:'2026-12-06',shiftMinutes:480,plannedStopMinutes:30,unplannedDowntimeMinutes:45,ratedKgPerHour:5000,totalProducedKg:25000,goodProductKg:24000,scrapKg:1000,energyKwh:1800});
 assert.equal(r.operatingMinutes,405);assert.equal(r.availabilityPct,90);assert.ok(Math.abs(r.performancePct-(25000/(5000*405/60)*100))<1e-8);assert.equal(r.qualityPct,96);assert.ok(Math.abs(r.energyKwhPerTon-72)<1e-8);assert.ok(r.oeePct<100);
});


test('shift report rejects impossible downtime and good output above total',()=>{
 const base={runCode:'R',lineName:'L',shiftDate:'2026-12-06',shiftMinutes:480,ratedKgPerHour:5000,totalProducedKg:1000,goodProductKg:900};
 assert.throws(()=>calculateShiftPerformance({...base,plannedStopMinutes:400,unplannedDowntimeMinutes:100}));
 assert.throws(()=>calculateShiftPerformance({...base,goodProductKg:1100}));
});

test('shift reports persist and older mill backups remain importable',()=>{
 const s=mem();const row=saveShiftReport({runCode:'R2',lineName:'Line B',shiftDate:'2026-12-06',shiftMinutes:480,plannedStopMinutes:20,unplannedDowntimeMinutes:30,ratedKgPerHour:4000,totalProducedKg:20000,goodProductKg:19800,energyKwh:1200},s);
 assert.equal(loadShiftReports(s).length,1);assert.ok(row.oeePct>0);
 const old=JSON.stringify({schema:'alesawy-mill-v1',costs:[],extrusionRuns:[],qcSamples:[]});
 const target=mem();const restored=importMillData(old,target);assert.equal(restored.shiftReports.length,0);
});

test('shift performance above nominal speed is flagged, not silently clamped',()=>{
 const r=calculateShiftPerformance({runCode:'R3',lineName:'Line C',shiftDate:'2026-12-06',shiftMinutes:60,ratedKgPerHour:1000,totalProducedKg:1200,goodProductKg:1200});
 assert.ok(r.performancePct>100);assert.ok(r.flags.some(x=>x.includes('تجاوز 100%')));
});

test('missing energy remains unknown and scrap cannot exceed nonconforming output',()=>{const base={runCode:'R4',lineName:'Line D',shiftDate:'2026-12-06',shiftMinutes:60,ratedKgPerHour:1000,totalProducedKg:1000,goodProductKg:900};const r=calculateShiftPerformance(base);assert.equal(r.energyKwhPerTon,null);assert.ok(r.flags.some(x=>x.includes('لم يُدخل استهلاك الكهرباء')));assert.throws(()=>calculateShiftPerformance({...base,scrapKg:200}));});
