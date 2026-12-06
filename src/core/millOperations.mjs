const COST_KEY='alesawy-aquaculture:mill-costs:v1';
const EXTRUSION_KEY='alesawy-aquaculture:extrusion-runs:v1';
const QC_KEY='alesawy-aquaculture:pellet-qc:v1';
const SHIFT_KEY='alesawy-aquaculture:mill-shifts:v1';
const id=(p)=>`${p}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
const number=(v,k,{min=0,max=Infinity,required=true}={})=>{if(v===null||v===undefined||v===''){if(!required)return null;throw new Error(`الحقل مطلوب: ${k}`);}const n=Number(v);if(!Number.isFinite(n)||n<min||n>max)throw new Error(`قيمة غير صالحة: ${k}`);return n;};
const read=(k,s=globalThis.localStorage)=>{if(!s)return [];try{const v=JSON.parse(s.getItem(k)||'[]');return Array.isArray(v)?v:[];}catch{return [];}};
const write=(k,v,s=globalThis.localStorage)=>{if(!s)throw new Error('التخزين المحلي غير متاح');s.setItem(k,JSON.stringify(v));return v;};

export function calculateManufacturingCost(input){
 const currency=String(input.currency||'').trim();if(!currency)throw new Error('العملة مطلوبة');
 const batchKg=number(input.batchKg,'batchKg',{min:0.000001});
 const yieldPct=number(input.yieldPct??100,'yieldPct',{min:0.000001,max:100});
 const rawMaterialCostPerKg=number(input.rawMaterialCostPerKg,'rawMaterialCostPerKg');
 const energyKwhPerTon=number(input.energyKwhPerTon??0,'energyKwhPerTon');
 const electricityPricePerKwh=number(input.electricityPricePerKwh??0,'electricityPricePerKwh');
 const laborCostPerTon=number(input.laborCostPerTon??0,'laborCostPerTon');
 const maintenanceCostPerTon=number(input.maintenanceCostPerTon??0,'maintenanceCostPerTon');
 const overheadCostPerTon=number(input.overheadCostPerTon??0,'overheadCostPerTon');
 const packagingCostPerKg=number(input.packagingCostPerKg??0,'packagingCostPerKg');
 const additiveCostPerKg=number(input.additiveCostPerKg??0,'additiveCostPerKg');
 const energyPerKg=energyKwhPerTon*electricityPricePerKwh/1000;
 const conversionPerKg=(energyPerKg+(laborCostPerTon+maintenanceCostPerTon+overheadCostPerTon)/1000+packagingCostPerKg+additiveCostPerKg);
 const inputCostPerKg=rawMaterialCostPerKg+conversionPerKg;
 const outputCostPerKg=inputCostPerKg/(yieldPct/100);
 const outputKg=batchKg*yieldPct/100;
 return {currency,batchInputKg:batchKg,estimatedSaleableOutputKg:outputKg,yieldPct,rawMaterialCostPerKg,energyCostPerKg:energyPerKg,laborCostPerKg:laborCostPerTon/1000,maintenanceCostPerKg:maintenanceCostPerTon/1000,overheadCostPerKg:overheadCostPerTon/1000,packagingCostPerKg,additiveCostPerKg,conversionCostPerKg:conversionPerKg,totalCostPerInputKg:inputCostPerKg,totalCostPerSaleableOutputKg:outputCostPerKg,totalBatchCost:outputCostPerKg*outputKg,assumptions:['التكاليف المدخلة على أساس كجم مدخل أو طن مدخل كما هو موضح بأسماء الحقول','فاقد التصنيع ممثل بنسبة المردود yieldPct ولا يضاف مرة ثانية','لا يشمل التمويل والإهلاك والضرائب إلا إذا أدرجت ضمن المصروفات غير المباشرة']};
}
export function createExtrusionRun(input){
 for(const k of ['runCode','runDate','lineName','screwType','operator','feedProduct'])if(!String(input[k]??'').trim())throw new Error(`الحقل مطلوب: ${k}`);
 if(input.screwType!=='twin_screw')throw new Error('هذا السجل مخصص لخط بثق مزدوج اللولب Twin Screw');
 const fields=['feedRateKgH','screwSpeedRpm','mainDriveLoadPct','conditionerMoisturePct','conditionerTempC','barrelZone1TempC','barrelZone2TempC','barrelZone3TempC','dieTempC','diePressureBar','dryerTempC','dryerResidenceMin','coatingRatePct'];
 const parameters={};for(const k of fields)parameters[k]=number(input.parameters?.[k]??input[k],k,{min:0,max:k.includes('Pct')?100:Infinity,required:false});
 const references=input.parameterReferences||{};const deviations=[];
 for(const [k,v] of Object.entries(parameters)){if(v===null)continue;const lim=references[k];if(!lim)continue;const min=lim.min==null?null:number(lim.min,`${k}.min`),max=lim.max==null?null:number(lim.max,`${k}.max`);if(min!==null&&max!==null&&min>max)throw new Error(`حدود مرجعية غير صحيحة للمتغير ${k}`);if((min!==null&&v<min)||(max!==null&&v>max))deviations.push({parameter:k,actual:v,min,max,reference:lim.reference||'user_defined'});}
 return {id:input.id||id('extrusion'),runCode:String(input.runCode).trim(),runDate:input.runDate,lineName:String(input.lineName).trim(),screwType:'twin_screw',operator:String(input.operator).trim(),feedProduct:String(input.feedProduct).trim(),parameters,parameterReferences:references,deviations,referenceBasis:input.referenceBasis||'not_specified',notes:input.notes||'',createdAt:input.createdAt||new Date().toISOString()};
}
export function createPelletQcSample(input){
 for(const k of ['sampleCode','sampledAt','runId','productName','method'])if(!String(input[k]??'').trim())throw new Error(`الحقل مطلوب: ${k}`);
 const measures=['moisturePct','pelletDiameterMm','bulkDensityKgM3','pdiPct','waterStabilityMin','floatabilityPct','finesPct'];const values={};for(const k of measures)values[k]=number(input.values?.[k]??input[k],k,{min:0,max:k.endsWith('Pct')?100:Infinity,required:false});
 const targets=input.targets||{};const checks=[];for(const k of measures){const v=values[k],t=targets[k];if(v===null||!t)continue;const min=t.min==null?null:number(t.min,`${k}.target.min`),max=t.max==null?null:number(t.max,`${k}.target.max`);if(min!==null&&max!==null&&min>max)throw new Error(`نطاق مستهدف غير صحيح: ${k}`);checks.push({parameter:k,actual:v,min,max,pass:(min===null||v>=min)&&(max===null||v<=max),reference:t.reference||'user_defined'});}
 return {id:input.id||id('qc'),sampleCode:input.sampleCode,sampledAt:input.sampledAt,runId:input.runId,productName:input.productName,method:input.method,values,targets,checks,allTargetsPass:checks.length>0&&checks.every(x=>x.pass),labOrOperator:input.labOrOperator||'',notes:input.notes||'',createdAt:input.createdAt||new Date().toISOString()};
}

export function calculateShiftPerformance(input){
 const runCode=String(input.runCode||'').trim();if(!runCode)throw new Error('كود التشغيلة مطلوب');
 const lineName=String(input.lineName||'').trim();if(!lineName)throw new Error('اسم الخط مطلوب');
 const shiftDate=String(input.shiftDate||'').trim();if(!/^\d{4}-\d{2}-\d{2}$/.test(shiftDate)||Number.isNaN(Date.parse(`${shiftDate}T00:00:00Z`)))throw new Error('تاريخ الوردية غير صالح');
 const shiftMinutes=number(input.shiftMinutes,'shiftMinutes',{min:0.000001});
 const plannedStopMinutes=number(input.plannedStopMinutes??0,'plannedStopMinutes');
 const unplannedDowntimeMinutes=number(input.unplannedDowntimeMinutes??0,'unplannedDowntimeMinutes');
 if(plannedStopMinutes>=shiftMinutes)throw new Error('التوقف المخطط يجب أن يكون أقل من مدة الوردية');
 const plannedProductionMinutes=shiftMinutes-plannedStopMinutes;
 if(unplannedDowntimeMinutes>plannedProductionMinutes)throw new Error('التوقف غير المخطط يتجاوز زمن الإنتاج المخطط');
 const operatingMinutes=plannedProductionMinutes-unplannedDowntimeMinutes;
 const ratedKgPerHour=number(input.ratedKgPerHour,'ratedKgPerHour',{min:0.000001});
 const totalProducedKg=number(input.totalProducedKg,'totalProducedKg');
 const goodProductKg=number(input.goodProductKg,'goodProductKg');
 if(goodProductKg>totalProducedKg)throw new Error('الإنتاج المطابق لا يمكن أن يتجاوز إجمالي الإنتاج');
 const scrapKg=number(input.scrapKg??(totalProducedKg-goodProductKg),'scrapKg');
 if(scrapKg>totalProducedKg-goodProductKg)throw new Error('الفاقد لا يمكن أن يتجاوز الإنتاج غير المطابق');
 const energyKwh=number(input.energyKwh,'energyKwh',{min:0,required:false});
 const availability=operatingMinutes/plannedProductionMinutes;
 const idealOutputKg=ratedKgPerHour*operatingMinutes/60;
 const performance=operatingMinutes>0?totalProducedKg/idealOutputKg:null;
 const quality=totalProducedKg>0?goodProductKg/totalProducedKg:null;
 const oee=performance===null||quality===null?null:availability*performance*quality;
 const energyKwhPerTon=totalProducedKg>0&&energyKwh!==null?energyKwh/(totalProducedKg/1000):null;
 const flags=[];
 if(performance!==null&&performance>1.000001)flags.push('الأداء المحسوب تجاوز 100%؛ راجع السرعة الاسمية أو وحدات الإنتاج والزمن');
 if(oee!==null&&oee>1.000001)flags.push('قيمة OEE تجاوزت 100% بسبب بيانات إدخال غير متسقة');
 if(totalProducedKg===0)flags.push('لا يوجد إنتاج مسجل؛ لا يمكن حساب الأداء والجودة وOEE');
 if(energyKwh===null)flags.push('لم يُدخل استهلاك الكهرباء؛ مؤشر kWh/ton غير متاح');
 return {runCode,lineName,shiftDate,shiftMinutes,plannedStopMinutes,plannedProductionMinutes,unplannedDowntimeMinutes,operatingMinutes,ratedKgPerHour,totalProducedKg,goodProductKg,scrapKg,energyKwh,availabilityPct:availability*100,performancePct:performance===null?null:performance*100,qualityPct:quality===null?null:quality*100,oeePct:oee===null?null:oee*100,energyKwhPerTon,flags,createdAt:input.createdAt||new Date().toISOString()};
}
export const loadShiftReports=(s)=>read(SHIFT_KEY,s);
export const saveShiftReport=(input,s)=>{const result=calculateShiftPerformance(input);const row={id:input.id||id('shift'),...result,notes:input.notes||''};if(loadShiftReports(s).some(x=>x.id===row.id))throw new Error('معرّف تقرير الوردية مستخدم بالفعل');write(SHIFT_KEY,[row,...loadShiftReports(s)],s);return row;};

export const loadManufacturingCosts=(s)=>read(COST_KEY,s);
export const saveManufacturingCost=(input,s)=>{const result=calculateManufacturingCost(input);const row={id:id('cost'),...input,result,createdAt:new Date().toISOString()};write(COST_KEY,[row,...loadManufacturingCosts(s)],s);return row;};
export const loadExtrusionRuns=(s)=>read(EXTRUSION_KEY,s);
export const saveExtrusionRun=(input,s)=>{const row=createExtrusionRun(input);write(EXTRUSION_KEY,[row,...loadExtrusionRuns(s)],s);return row;};
export const loadPelletQcSamples=(s)=>read(QC_KEY,s);
export const savePelletQcSample=(input,s)=>{const row=createPelletQcSample(input);write(QC_KEY,[row,...loadPelletQcSamples(s)],s);return row;};
export function exportMillData(s){return JSON.stringify({schema:'alesawy-mill-v1',exportedAt:new Date().toISOString(),costs:loadManufacturingCosts(s),extrusionRuns:loadExtrusionRuns(s),qcSamples:loadPelletQcSamples(s),shiftReports:loadShiftReports(s)},null,2);}
export function importMillData(json,s){const d=JSON.parse(json);if(d?.schema!=='alesawy-mill-v1'||!Array.isArray(d.costs)||!Array.isArray(d.extrusionRuns)||!Array.isArray(d.qcSamples))throw new Error('ملف بيانات المصنع غير متوافق');const runs=d.extrusionRuns.map(createExtrusionRun),samples=d.qcSamples.map(createPelletQcSample),shifts=(d.shiftReports||[]).map(x=>({...calculateShiftPerformance(x),id:x.id||id('shift'),notes:x.notes||''}));const ids=new Set(runs.map(x=>x.id));if(samples.some(x=>!ids.has(x.runId)))throw new Error('عينة جودة مرتبطة بتشغيلة بثق غير موجودة');write(COST_KEY,d.costs,s);write(EXTRUSION_KEY,runs,s);write(QC_KEY,samples,s);write(SHIFT_KEY,shifts,s);return {costs:d.costs,extrusionRuns:runs,qcSamples:samples,shiftReports:shifts};}
