const STORAGE_KEY = 'alesawy-aquaculture:cycles:v1';

const textFields = ['farmName', 'siteName', 'unitName', 'speciesId', 'stage', 'system', 'stockingDate'];
const numericFields = ['initialStock', 'initialMeanWeightG'];

export function createCycle(input, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') throw new TypeError('بيانات دورة الإنتاج غير صالحة');
  for (const key of textFields) {
    if (!String(input[key] ?? '').trim()) throw new Error(`الحقل مطلوب: ${key}`);
  }
  const values = {};
  for (const key of numericFields) {
    const raw = input[key];
    const value = raw === '' || raw === undefined || raw === null ? null : Number(raw);
    if (value !== null && (!Number.isFinite(value) || value < 0)) throw new Error(`قيمة رقمية غير صالحة: ${key}`);
    values[key] = value;
  }
  if (values.initialStock === null || values.initialStock <= 0) throw new Error('يجب إدخال عدد تخزين ابتدائي أكبر من صفر');
  if (input.plannedHarvestDate && input.plannedHarvestDate < input.stockingDate) throw new Error('موعد الحصاد المخطط لا يمكن أن يسبق تاريخ التخزين');
  const status = input.status || 'active';
  if (!['planned', 'active', 'harvested', 'closed'].includes(status)) throw new Error('حالة دورة الإنتاج غير معروفة');
  return {
    id: input.id || `cycle_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: input.createdAt || now,
    updatedAt: now,
    ...Object.fromEntries(textFields.map(key => [key, String(input[key]).trim()])),
    plannedHarvestDate: input.plannedHarvestDate || '',
    status,
    notes: input.notes || '',
    ...values
  };
}

export function loadCycles(storage = globalThis.localStorage) {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

export function saveCycle(input, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const record = createCycle(input);
  const cycles = loadCycles(storage);
  if (cycles.some(cycle => cycle.id === record.id)) throw new Error('معرّف دورة الإنتاج مستخدم بالفعل');
  storage.setItem(STORAGE_KEY, JSON.stringify([record, ...cycles]));
  return record;
}

export function updateCycle(id, changes, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const cycles = loadCycles(storage);
  const index = cycles.findIndex(cycle => cycle.id === id);
  if (index < 0) throw new Error('دورة الإنتاج غير موجودة');
  const updated = createCycle({ ...cycles[index], ...changes, id, createdAt: cycles[index].createdAt });
  cycles[index] = updated;
  storage.setItem(STORAGE_KEY, JSON.stringify(cycles));
  return updated;
}

export function deleteCycle(id, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const cycles = loadCycles(storage).filter(cycle => cycle.id !== id);
  storage.setItem(STORAGE_KEY, JSON.stringify(cycles));
  return cycles;
}

export function exportCycles(storage = globalThis.localStorage) {
  return JSON.stringify({ schema: 'alesawy-cycles-v1', exportedAt: new Date().toISOString(), records: loadCycles(storage) }, null, 2);
}

export function importCycles(json, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const data = JSON.parse(json);
  if (data?.schema !== 'alesawy-cycles-v1' || !Array.isArray(data.records)) throw new Error('ملف دورات الإنتاج غير متوافق');
  const checked = data.records.map(item => createCycle(item));
  if (new Set(checked.map(item => item.id)).size !== checked.length) throw new Error('النسخة تحتوي على معرّفات دورات مكررة');
  storage.setItem(STORAGE_KEY, JSON.stringify(checked));
  return checked;
}

export function summarizeCycles(cycles, operations = []) {
  return cycles.map(cycle => {
    const related = operations.filter(record => record.cycleId === cycle.id);
    const latest = related.reduce((best, record) => !best || record.recordedAt > best.recordedAt ? record : best, null);
    const mortality = related.reduce((sum, record) => sum + (record.mortalityCount || 0), 0);
    return {
      ...cycle,
      linkedRecords: related.length,
      recordedMortality: mortality,
      latestRecordDate: latest?.recordedAt || null,
      latestStockCount: latest?.stockCount ?? null,
      latestMeanWeightG: latest?.meanWeightG ?? null,
      latestBiomassKg: latest?.stockCount != null && latest?.meanWeightG != null
        ? latest.stockCount * latest.meanWeightG / 1000
        : null
    };
  });
}
