const STORAGE_KEY = 'alesawy-aquaculture:operations:v1';

export function createOperation(input, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') throw new TypeError('بيانات السجل غير صالحة');
  const required = ['siteName', 'speciesId', 'stage', 'recordedAt'];
  for (const key of required) if (!String(input[key] ?? '').trim()) throw new Error(`الحقل مطلوب: ${key}`);
  const numeric = ['stockCount', 'mortalityCount', 'meanWeightG', 'temperatureC', 'salinityPpt', 'dissolvedOxygenMgL', 'ph', 'tanMgL', 'nitriteMgL', 'sedimentOrganicPct', 'sedimentGrainSizeUm', 'waterDepthM', 'currentVelocityMs'];
  const values = {};
  for (const key of numeric) {
    const value = input[key] === '' || input[key] === undefined || input[key] === null ? null : Number(input[key]);
    if (value !== null && (!Number.isFinite(value) || value < 0)) throw new Error(`قيمة رقمية غير صالحة: ${key}`);
    values[key] = value;
  }
  if (values.mortalityCount !== null && values.stockCount !== null && values.mortalityCount > values.stockCount) throw new Error('النفوق لا يمكن أن يتجاوز العدد المسجل');
  return { id: input.id || `op_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, createdAt: now, ...Object.fromEntries(required.map(k => [k, String(input[k]).trim()])), system: input.system || 'unspecified', cycleId: input.cycleId || '', unitName: input.unitName || '', bottomSubstrate: input.bottomSubstrate || '', notes: input.notes || '', ...values };
}

export function loadOperations(storage = globalThis.localStorage) {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

export function saveOperation(input, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const record = createOperation(input);
  const records = loadOperations(storage);
  storage.setItem(STORAGE_KEY, JSON.stringify([record, ...records]));
  return record;
}

export function deleteOperation(id, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const records = loadOperations(storage).filter(item => item.id !== id);
  storage.setItem(STORAGE_KEY, JSON.stringify(records));
  return records;
}

export function exportOperations(storage = globalThis.localStorage) {
  return JSON.stringify({ schema: 'alesawy-operations-v1', exportedAt: new Date().toISOString(), records: loadOperations(storage) }, null, 2);
}

export function importOperations(json, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const data = JSON.parse(json);
  if (data?.schema !== 'alesawy-operations-v1' || !Array.isArray(data.records)) throw new Error('ملف النسخة الاحتياطية غير متوافق');
  const checked = data.records.map(item => createOperation(item));
  storage.setItem(STORAGE_KEY, JSON.stringify(checked));
  return checked;
}
