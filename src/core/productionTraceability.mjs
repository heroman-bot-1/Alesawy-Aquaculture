const LOTS_KEY = 'alesawy-aquaculture:raw-material-lots:v1';
const BATCHES_KEY = 'alesawy-aquaculture:production-batches:v1';
const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const read = (key, storage = globalThis.localStorage) => {
  if (!storage) return [];
  try { const value = JSON.parse(storage.getItem(key) || '[]'); return Array.isArray(value) ? value : []; }
  catch { return []; }
};
const write = (key, rows, storage = globalThis.localStorage) => {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  storage.setItem(key, JSON.stringify(rows));
  return rows;
};
const requiredText = (value, field) => {
  const text = String(value ?? '').trim();
  if (!text) throw new Error(`الحقل مطلوب: ${field}`);
  return text;
};
const positive = (value, field, { allowZero = false } = {}) => {
  if (value === '' || value === null || value === undefined) throw new Error(`الحقل مطلوب: ${field}`);
  const number = Number(value);
  if (!Number.isFinite(number) || (allowZero ? number < 0 : number <= 0)) throw new Error(`قيمة غير صالحة: ${field}`);
  return number;
};
const validDate = (value, field) => {
  const date = String(value ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) throw new Error(`تاريخ غير صالح: ${field}`);
  return date;
};

export function createRawMaterialLot(input) {
  const row = {
    id: input.id || makeId('rawlot'),
    ingredientId: requiredText(input.ingredientId, 'الخامة'),
    ingredientName: requiredText(input.ingredientName, 'اسم الخامة'),
    lotCode: requiredText(input.lotCode, 'رقم لوط الخام'),
    supplier: String(input.supplier || '').trim(),
    receivedAt: validDate(input.receivedAt, 'تاريخ الاستلام'),
    expiryDate: input.expiryDate ? validDate(input.expiryDate, 'تاريخ الصلاحية') : null,
    receivedQtyKg: positive(input.receivedQtyKg, 'الكمية المستلمة'),
    availableQtyKg: positive(input.availableQtyKg ?? input.receivedQtyKg, 'الرصيد المتاح'),
    pricePerKg: positive(input.pricePerKg, 'سعر الكيلو', { allowZero: true }),
    currency: requiredText(input.currency, 'العملة'),
    certificateRef: String(input.certificateRef || '').trim(),
    notes: String(input.notes || '').trim(),
    createdAt: input.createdAt || new Date().toISOString()
  };
  if (row.availableQtyKg > row.receivedQtyKg) throw new Error('الرصيد المتاح لا يمكن أن يتجاوز الكمية المستلمة');
  if (row.expiryDate && row.expiryDate < row.receivedAt) throw new Error('تاريخ الصلاحية يسبق تاريخ الاستلام');
  return row;
}
export const loadRawMaterialLots = (storage) => read(LOTS_KEY, storage);
export function saveRawMaterialLot(input, storage = globalThis.localStorage) {
  const row = createRawMaterialLot(input);
  const rows = loadRawMaterialLots(storage);
  if (rows.some((x) => x.id === row.id || (x.ingredientId === row.ingredientId && x.lotCode === row.lotCode))) throw new Error('رقم لوط الخام مسجل بالفعل لهذه الخامة');
  write(LOTS_KEY, [row, ...rows], storage);
  return row;
}

export function createProductionBatch(input, lots, now = new Date().toISOString()) {
  for (const field of ['batchCode', 'productName', 'productionDate', 'currency']) requiredText(input[field], field);
  const productionDate = validDate(input.productionDate, 'تاريخ الإنتاج');
  const inputKg = positive(input.inputKg, 'وزن الخلطة الداخلة');
  const yieldPct = positive(input.yieldPct, 'مردود المنتج الصالح');
  if (yieldPct > 100) throw new Error('مردود المنتج الصالح لا يمكن أن يتجاوز 100%');
  if (!Array.isArray(input.lines) || input.lines.length === 0) throw new Error('أضف خامة واحدة على الأقل إلى الدفعة');
  const ids = new Set();
  const lines = input.lines.map((line) => {
    const lotId = requiredText(line.lotId, 'لوط الخام');
    if (ids.has(lotId)) throw new Error('لا تكرر لوط الخام في أكثر من سطر؛ اجمع كميته في سطر واحد');
    ids.add(lotId);
    const lot = lots.find((item) => item.id === lotId);
    if (!lot) throw new Error('لوط الخام المحدد غير موجود');
    if (lot.expiryDate && lot.expiryDate < productionDate) throw new Error(`لوط الخام ${lot.lotCode} منتهي الصلاحية قبل تاريخ الإنتاج`);
    if (lot.currency !== input.currency) throw new Error('يجب توحيد عملة جميع لوطات الخامات في الدفعة');
    const inclusionPct = positive(line.inclusionPct, 'نسبة الإدخال');
    const consumedKg = inputKg * inclusionPct / 100;
    if (consumedKg > lot.availableQtyKg + 1e-8) throw new Error(`الرصيد غير كافٍ من لوط ${lot.lotCode}: المطلوب ${consumedKg.toFixed(3)} كجم والمتاح ${lot.availableQtyKg.toFixed(3)} كجم`);
    return { lotId, ingredientId: lot.ingredientId, ingredientName: lot.ingredientName, lotCode: lot.lotCode, inclusionPct, consumedKg, unitCost: lot.pricePerKg, lineCost: consumedKg * lot.pricePerKg };
  });
  const totalPct = lines.reduce((sum, line) => sum + line.inclusionPct, 0);
  if (Math.abs(totalPct - 100) > 1e-6) throw new Error(`مجموع نسب الخامات يجب أن يساوي 100% (الحالي ${totalPct.toFixed(4)}%)`);
  const rawMaterialCost = lines.reduce((sum, line) => sum + line.lineCost, 0);
  const outputKg = inputKg * yieldPct / 100;
  return {
    id: input.id || makeId('batch'), batchCode: requiredText(input.batchCode, 'كود الدفعة'),
    productName: requiredText(input.productName, 'اسم المنتج'), productionDate, inputKg, yieldPct,
    saleableOutputKg: outputKg, rejectedOrProcessLossKg: inputKg - outputKg,
    currency: input.currency, lines, rawMaterialCost, rawMaterialCostPerInputKg: rawMaterialCost / inputKg,
    rawMaterialCostPerSaleableKg: rawMaterialCost / outputKg, extrusionRunId: input.extrusionRunId || null,
    finishedLotCode: requiredText(input.finishedLotCode, 'رقم لوط المنتج النهائي'), notes: String(input.notes || '').trim(), createdAt: now
  };
}
export const loadProductionBatches = (storage) => read(BATCHES_KEY, storage);
export function saveProductionBatch(input, storage = globalThis.localStorage) {
  const lots = loadRawMaterialLots(storage);
  const batches = loadProductionBatches(storage);
  const batch = createProductionBatch(input, lots);
  if (batches.some((x) => x.id === batch.id || x.batchCode === batch.batchCode || x.finishedLotCode === batch.finishedLotCode)) throw new Error('كود الدفعة أو لوط المنتج النهائي مستخدم بالفعل');
  const updatedLots = lots.map((lot) => {
    const line = batch.lines.find((x) => x.lotId === lot.id);
    return line ? { ...lot, availableQtyKg: Math.max(0, lot.availableQtyKg - line.consumedKg), updatedAt: new Date().toISOString() } : lot;
  });
  // Validate all calculations before writing; keep a compact rollback if a storage write fails.
  const oldLots = storage?.getItem(LOTS_KEY) ?? null;
  const oldBatches = storage?.getItem(BATCHES_KEY) ?? null;
  try {
    write(LOTS_KEY, updatedLots, storage);
    write(BATCHES_KEY, [batch, ...batches], storage);
  } catch (error) {
    if (storage) {
      if (oldLots === null) storage.removeItem(LOTS_KEY); else storage.setItem(LOTS_KEY, oldLots);
      if (oldBatches === null) storage.removeItem(BATCHES_KEY); else storage.setItem(BATCHES_KEY, oldBatches);
    }
    throw error;
  }
  return batch;
}
export function exportProductionTraceability(storage = globalThis.localStorage) {
  return JSON.stringify({ schema: 'alesawy-production-traceability-v1', exportedAt: new Date().toISOString(), rawMaterialLots: loadRawMaterialLots(storage), productionBatches: loadProductionBatches(storage) }, null, 2);
}
export function importProductionTraceability(json, storage = globalThis.localStorage) {
  const data = JSON.parse(json);
  if (data?.schema !== 'alesawy-production-traceability-v1' || !Array.isArray(data.rawMaterialLots) || !Array.isArray(data.productionBatches)) throw new Error('ملف تتبع الإنتاج غير متوافق');
  const lots = data.rawMaterialLots.map((row) => createRawMaterialLot({ ...row, availableQtyKg: row.receivedQtyKg }));
  if (new Set(lots.map((x) => x.id)).size !== lots.length) throw new Error('معرفات لوطات خام مكررة');
  if (new Set(lots.map((x) => `${x.ingredientId}:${x.lotCode}`)).size !== lots.length) throw new Error('أرقام لوطات خام مكررة للخامة نفسها');
  const batchCodes = new Set(); const finishedCodes = new Set();
  const batches = data.productionBatches.map((x) => {
    const batch = createProductionBatch(x, lots);
    if (batchCodes.has(batch.batchCode) || finishedCodes.has(batch.finishedLotCode)) throw new Error('أكواد دفعات أو لوطات نهائية مكررة');
    batchCodes.add(batch.batchCode); finishedCodes.add(batch.finishedLotCode);
    return batch;
  });
  // Reconstruct balances from receipts minus recorded consumption; do not trust imported balances alone.
  const consumed = new Map();
  for (const batch of batches) for (const line of batch.lines) consumed.set(line.lotId, (consumed.get(line.lotId) || 0) + line.consumedKg);
  const rebuiltLots = lots.map((lot) => {
    const balance = lot.receivedQtyKg - (consumed.get(lot.id) || 0);
    if (balance < -1e-7) throw new Error(`النسخة تستهلك كمية أكبر من المستلم من لوط ${lot.lotCode}`);
    return { ...lot, availableQtyKg: Math.max(0, balance) };
  });
  write(LOTS_KEY, rebuiltLots, storage); write(BATCHES_KEY, batches, storage);
  return { rawMaterialLots: rebuiltLots, productionBatches: batches };
}
