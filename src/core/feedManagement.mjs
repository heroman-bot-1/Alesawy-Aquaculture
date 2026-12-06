const FEEDS_KEY = 'alesawy-aquaculture:feed-products:v1';
const LOTS_KEY = 'alesawy-aquaculture:feed-lots:v1';
const RECORDS_KEY = 'alesawy-aquaculture:feeding-records:v1';
const nutrientFields = ['crudeProteinPct','crudeLipidPct','crudeFiberPct','ashPct','moisturePct','digestibleEnergyMcalKg'];
const finiteOptional = (value, field, max = Infinity) => {
  if (value === '' || value === undefined || value === null) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > max) throw new Error(`قيمة غير صالحة للحقل ${field}`);
  return n;
};
const makeId = prefix => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
const read = (key, storage = globalThis.localStorage) => {
  if (!storage) return [];
  try { const value = JSON.parse(storage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; } catch { return []; }
};
const write = (key, value, storage = globalThis.localStorage) => {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  storage.setItem(key, JSON.stringify(value));
  return value;
};

export function createFeedProduct(input, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') throw new TypeError('بيانات العلف غير صالحة');
  for (const field of ['name','manufacturer','targetSpeciesId','stage','physicalForm']) {
    if (!String(input[field] ?? '').trim()) throw new Error(`الحقل مطلوب: ${field}`);
  }
  if (!['floating','sinking','slow_sinking','unknown'].includes(input.physicalForm)) throw new Error('الشكل الفيزيائي للعلف غير معروف');
  const nutrients = {};
  for (const field of nutrientFields) nutrients[field] = finiteOptional(input[field] ?? input.nutrients?.[field], field, field === 'digestibleEnergyMcalKg' ? 20 : 100);
  const proximate = ['crudeProteinPct','crudeLipidPct','crudeFiberPct','ashPct','moisturePct'].every(k => nutrients[k] !== null);
  if (proximate && nutrients.crudeProteinPct + nutrients.crudeLipidPct + nutrients.crudeFiberPct + nutrients.ashPct + nutrients.moisturePct > 105) throw new Error('مجموع التحاليل التقريبية غير منطقي؛ راجع الوحدات والقيم');
  const pelletSizeMm = finiteOptional(input.pelletSizeMm, 'pelletSizeMm', 100);
  return { id: input.id || makeId('feed'), createdAt: input.createdAt || now, name: String(input.name).trim(), manufacturer: String(input.manufacturer).trim(), targetSpeciesId: String(input.targetSpeciesId).trim(), stage: String(input.stage).trim(), physicalForm: input.physicalForm, pelletSizeMm, nutrientSource: input.nutrientSource || 'not_specified', nutrients, notes: input.notes || '' };
}

export function loadFeedProducts(storage = globalThis.localStorage) { return read(FEEDS_KEY, storage); }
export function saveFeedProduct(input, storage = globalThis.localStorage) {
  const product = createFeedProduct(input); const all = loadFeedProducts(storage);
  if (all.some(x => x.id === product.id)) throw new Error('معرّف العلف مستخدم بالفعل');
  write(FEEDS_KEY, [product, ...all], storage); return product;
}

export function createFeedLot(input, products, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') throw new TypeError('بيانات تشغيلة العلف غير صالحة');
  for (const field of ['feedProductId','lotCode','manufactureDate','currency']) if (!String(input[field] ?? '').trim()) throw new Error(`الحقل مطلوب: ${field}`);
  if (!products.some(p => p.id === input.feedProductId)) throw new Error('منتج العلف المرتبط غير موجود');
  const quantityKg = finiteOptional(input.quantityKg, 'quantityKg');
  const pricePerKg = finiteOptional(input.pricePerKg, 'pricePerKg');
  if (quantityKg === null || quantityKg <= 0 || pricePerKg === null) throw new Error('أدخل كمية موجبة وسعرًا صالحًا للكيلو');
  if (input.expiryDate && input.expiryDate < input.manufactureDate) throw new Error('تاريخ الانتهاء يسبق تاريخ التصنيع');
  return { id: input.id || makeId('lot'), createdAt: input.createdAt || now, feedProductId: input.feedProductId, lotCode: String(input.lotCode).trim(), manufactureDate: input.manufactureDate, expiryDate: input.expiryDate || '', quantityKg, pricePerKg, currency: input.currency, supplier: input.supplier || '', labAnalysis: input.labAnalysis || null, notes: input.notes || '' };
}
export function loadFeedLots(storage = globalThis.localStorage) { return read(LOTS_KEY, storage); }
export function saveFeedLot(input, products, storage = globalThis.localStorage) {
  const lot = createFeedLot(input, products); const all = loadFeedLots(storage);
  if (all.some(x => x.id === lot.id || (x.feedProductId === lot.feedProductId && x.lotCode === lot.lotCode))) throw new Error('رقم التشغيلة مسجل بالفعل لهذا العلف');
  write(LOTS_KEY, [lot, ...all], storage); return lot;
}

export function calculateDailyFeed(biomassKg, feedingRatePct) {
  const biomass = Number(biomassKg), rate = Number(feedingRatePct);
  if (!Number.isFinite(biomass) || biomass < 0 || !Number.isFinite(rate) || rate < 0 || rate > 100) throw new Error('الكتلة الحيوية أو معدل التغذية غير صالح');
  return biomass * rate / 100;
}

export function createFeedingRecord(input, cycles, lots, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') throw new TypeError('بيانات سجل التغذية غير صالحة');
  for (const field of ['cycleId','feedLotId','fedAt']) if (!String(input[field] ?? '').trim()) throw new Error(`الحقل مطلوب: ${field}`);
  if (!cycles.some(c => c.id === input.cycleId)) throw new Error('دورة الإنتاج غير موجودة');
  const lot = lots.find(x => x.id === input.feedLotId); if (!lot) throw new Error('تشغيلة العلف غير موجودة');
  const feedingDate = String(input.fedAt).slice(0,10);
  if (feedingDate < lot.manufactureDate || (lot.expiryDate && feedingDate > lot.expiryDate)) throw new Error('تاريخ التغذية خارج فترة صلاحية التشغيلة');
  const biomassKg = finiteOptional(input.biomassKg, 'biomassKg');
  const feedingRatePct = finiteOptional(input.feedingRatePct, 'feedingRatePct', 100);
  const plannedQuantityKg = input.plannedQuantityKg === '' || input.plannedQuantityKg == null ? (biomassKg !== null && feedingRatePct !== null ? calculateDailyFeed(biomassKg, feedingRatePct) : null) : finiteOptional(input.plannedQuantityKg, 'plannedQuantityKg');
  const actualQuantityKg = finiteOptional(input.actualQuantityKg, 'actualQuantityKg');
  const uneatenQuantityKg = finiteOptional(input.uneatenQuantityKg, 'uneatenQuantityKg');
  const mealsCount = Number(input.mealsCount);
  if (actualQuantityKg === null || actualQuantityKg <= 0) throw new Error('كمية العلف المصروفة يجب أن تكون أكبر من صفر');
  if (!Number.isSafeInteger(mealsCount) || mealsCount <= 0) throw new Error('عدد الوجبات يجب أن يكون عددًا صحيحًا موجبًا');
  if (uneatenQuantityKg !== null && uneatenQuantityKg > actualQuantityKg) throw new Error('العلف المتبقي لا يمكن أن يتجاوز الكمية المصروفة');
  return { id: input.id || makeId('feedrec'), createdAt: input.createdAt || now, cycleId: input.cycleId, feedLotId: input.feedLotId, fedAt: input.fedAt, biomassKg, meanWeightG: finiteOptional(input.meanWeightG, 'meanWeightG'), feedingRatePct, plannedQuantityKg, actualQuantityKg, uneatenQuantityKg, mealsCount, feedingMethod: input.feedingMethod || 'manual', notes: input.notes || '', cost: actualQuantityKg * lot.pricePerKg, currency: lot.currency };
}
export function loadFeedingRecords(storage = globalThis.localStorage) { return read(RECORDS_KEY, storage); }
export function saveFeedingRecord(input, cycles, lots, storage = globalThis.localStorage) {
  const record = createFeedingRecord(input, cycles, lots); const all = loadFeedingRecords(storage);
  if (all.some(x => x.id === record.id)) throw new Error('معرّف سجل التغذية مستخدم بالفعل');
  const lot = lots.find(x => x.id === record.feedLotId);
  const alreadyIssued = all.filter(x => x.feedLotId === record.feedLotId).reduce((sum,x) => sum + x.actualQuantityKg, 0);
  if (alreadyIssued + record.actualQuantityKg > lot.quantityKg + 1e-9) throw new Error('كمية التغذية تتجاوز رصيد تشغيلة العلف المستلمة');
  write(RECORDS_KEY, [record, ...all], storage); return record;
}
export function summarizeFeeding(cycleId, records = loadFeedingRecords()) {
  const rows = records.filter(r => r.cycleId === cycleId);
  const fed = rows.reduce((s,r) => s + r.actualQuantityKg, 0);
  const uneatenKnown = rows.filter(r => r.uneatenQuantityKg !== null);
  const uneaten = uneatenKnown.reduce((s,r) => s + r.uneatenQuantityKg, 0);
  const costs = rows.reduce((s,r) => s + r.cost, 0);
  const currencies = [...new Set(rows.map(r => r.currency))];
  return { cycleId, recordCount: rows.length, actualFeedKg: fed, knownUneatenKg: uneatenKnown.length ? uneaten : null, estimatedConsumedFeedKg: uneatenKnown.length === rows.length && rows.length ? fed - uneaten : null, feedCost: costs, currency: currencies.length === 1 ? currencies[0] : (currencies.length ? 'mixed' : null) };
}
export function calculateApparentFcr(feedConsumedKg, biomassGainKg) {
  const feed = Number(feedConsumedKg), gain = Number(biomassGainKg);
  if (!Number.isFinite(feed) || feed < 0 || !Number.isFinite(gain) || gain <= 0) throw new Error('يلزم علف مستهلك غير سالب وزيادة كتلة حيوية موجبة لحساب apparent FCR');
  return feed / gain;
}
export function exportFeedData(storage = globalThis.localStorage) {
  return JSON.stringify({ schema: 'alesawy-feed-data-v1', exportedAt: new Date().toISOString(), products: loadFeedProducts(storage), lots: loadFeedLots(storage), feedingRecords: loadFeedingRecords(storage) }, null, 2);
}
export function importFeedData(json, cycles, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const data = JSON.parse(json);
  if (data?.schema !== 'alesawy-feed-data-v1' || !Array.isArray(data.products) || !Array.isArray(data.lots) || !Array.isArray(data.feedingRecords)) throw new Error('ملف بيانات التغذية غير متوافق');
  const products = data.products.map(p => createFeedProduct(p));
  const lots = data.lots.map(l => createFeedLot(l, products));
  const records = data.feedingRecords.map(r => createFeedingRecord(r, cycles, lots));
  for (const lot of lots) { const used = records.filter(r=>r.feedLotId===lot.id).reduce((sum,r)=>sum+r.actualQuantityKg,0); if (used > lot.quantityKg + 1e-9) throw new Error('سجلات التغذية تتجاوز كمية التشغيلة المستلمة'); }
  for (const [rows, label] of [[products,'الأعلاف'],[lots,'التشغيلات'],[records,'سجلات التغذية']]) if (new Set(rows.map(x=>x.id)).size !== rows.length) throw new Error(`توجد معرّفات مكررة في ${label}`);
  write(FEEDS_KEY, products, storage); write(LOTS_KEY, lots, storage); write(RECORDS_KEY, records, storage);
  return { products, lots, feedingRecords: records };
}
