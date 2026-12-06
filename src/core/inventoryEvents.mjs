const STORAGE_KEY = 'alesawy-aquaculture:inventory-events:v1';
export const EVENT_TYPES = Object.freeze(['stock_in','mortality','harvest','transfer_in','transfer_out','adjustment']);
const labels = { stock_in: 'إضافة مخزون', mortality: 'نفوق', harvest: 'حصاد', transfer_in: 'نقل وارد', transfer_out: 'نقل صادر', adjustment: 'تسوية جرد' };

export function createInventoryEvent(input, now = new Date().toISOString()) {
  if (!input || typeof input !== 'object') throw new TypeError('بيانات حركة المخزون غير صالحة');
  for (const key of ['cycleId','eventType','eventDate']) if (!String(input[key] ?? '').trim()) throw new Error(`الحقل مطلوب: ${key}`);
  if (!EVENT_TYPES.includes(input.eventType)) throw new Error('نوع حركة المخزون غير معروف');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(input.eventDate)) || Number.isNaN(Date.parse(`${input.eventDate}T00:00:00Z`))) throw new Error('تاريخ الحركة غير صالح');
  const quantity = Number(input.quantity);
  if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error('الكمية يجب أن تكون عددًا صحيحًا موجبًا');
  const adjustmentSign = input.eventType === 'adjustment' ? input.adjustmentSign : null;
  if (input.eventType === 'adjustment' && !['increase','decrease'].includes(adjustmentSign)) throw new Error('حدد اتجاه التسوية: زيادة أو نقص');
  if (input.eventType === 'transfer_out' && !String(input.destinationUnit ?? '').trim()) throw new Error('حدد جهة النقل');
  if (input.eventType === 'transfer_in' && !String(input.sourceUnit ?? '').trim()) throw new Error('حدد جهة النقل');
  return {
    id: input.id || `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: input.createdAt || now,
    cycleId: String(input.cycleId), eventType: input.eventType, eventDate: String(input.eventDate), quantity,
    adjustmentSign, sourceUnit: input.sourceUnit || '', destinationUnit: input.destinationUnit || '',
    reference: input.reference || '', notes: input.notes || ''
  };
}

export function loadInventoryEvents(storage = globalThis.localStorage) {
  if (!storage) return [];
  try { const data = JSON.parse(storage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(data) ? data : []; }
  catch { return []; }
}

export function saveInventoryEvent(input, cycles, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const event = createInventoryEvent(input);
  const cycle = cycles.find(item => item.id === event.cycleId);
  if (!cycle) throw new Error('دورة الإنتاج المحددة غير موجودة');
  if (event.eventDate < cycle.stockingDate) throw new Error('تاريخ الحركة يسبق تاريخ تخزين الدورة');
  const all = loadInventoryEvents(storage);
  const resulting = [...all.filter(item => item.cycleId === cycle.id), event];
  const projected = calculateCycleStock(cycle, resulting);
  if (projected.timeline.some(item => item.balanceAfter < 0)) throw new Error('الحركة تتجاوز المخزون المتاح في تاريخها؛ راجع الحركات اللاحقة والسابقة');
  if (all.some(item => item.id === event.id)) throw new Error('معرّف الحركة مستخدم بالفعل');
  storage.setItem(STORAGE_KEY, JSON.stringify([event, ...all]));
  return event;
}

export function deleteInventoryEvent(id, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const remaining = loadInventoryEvents(storage).filter(item => item.id !== id);
  storage.setItem(STORAGE_KEY, JSON.stringify(remaining));
  return remaining;
}

export function eventDelta(event) {
  if (['stock_in','transfer_in'].includes(event.eventType)) return event.quantity;
  if (['mortality','harvest','transfer_out'].includes(event.eventType)) return -event.quantity;
  return event.adjustmentSign === 'increase' ? event.quantity : -event.quantity;
}

export function calculateCycleStock(cycle, events = []) {
  const ordered = events.filter(event => event.cycleId === cycle.id).slice().sort((a,b) => a.eventDate.localeCompare(b.eventDate) || a.createdAt.localeCompare(b.createdAt));
  let stock = Number(cycle.initialStock);
  let mortality = 0, harvested = 0, stocked = 0, transferredIn = 0, transferredOut = 0, adjustments = 0;
  const timeline = [];
  for (const event of ordered) {
    stock += eventDelta(event);
    if (event.eventType === 'mortality') mortality += event.quantity;
    if (event.eventType === 'harvest') harvested += event.quantity;
    if (event.eventType === 'stock_in') stocked += event.quantity;
    if (event.eventType === 'transfer_in') transferredIn += event.quantity;
    if (event.eventType === 'transfer_out') transferredOut += event.quantity;
    if (event.eventType === 'adjustment') adjustments += eventDelta(event);
    timeline.push({ ...event, balanceAfter: stock });
  }
  return { cycleId: cycle.id, openingStock: Number(cycle.initialStock), currentStock: stock, mortality, harvested, stocked, transferredIn, transferredOut, adjustments, eventCount: ordered.length, timeline };
}

export function summarizeInventory(cycles, events = []) {
  return cycles.map(cycle => ({ ...cycle, inventory: calculateCycleStock(cycle, events) }));
}

export function exportInventoryEvents(storage = globalThis.localStorage) {
  return JSON.stringify({ schema: 'alesawy-inventory-events-v1', exportedAt: new Date().toISOString(), records: loadInventoryEvents(storage) }, null, 2);
}

export function importInventoryEvents(json, cycles, storage = globalThis.localStorage) {
  if (!storage) throw new Error('التخزين المحلي غير متاح');
  const data = JSON.parse(json);
  if (data?.schema !== 'alesawy-inventory-events-v1' || !Array.isArray(data.records)) throw new Error('ملف حركات المخزون غير متوافق');
  const checked = data.records.map(item => createInventoryEvent(item));
  if (new Set(checked.map(item => item.id)).size !== checked.length) throw new Error('النسخة تحتوي على معرّفات حركات مكررة');
  for (const event of checked) {
    const cycle = cycles.find(item => item.id === event.cycleId);
    if (!cycle) throw new Error('توجد حركة مرتبطة بدورة غير موجودة');
    if (event.eventDate < cycle.stockingDate) throw new Error('تاريخ حركة يسبق تخزين الدورة');
  }
  for (const cycle of cycles) {
    const result = calculateCycleStock(cycle, checked);
    if (result.currentStock < 0 || result.timeline.some(item => item.balanceAfter < 0)) throw new Error('النسخة تحتوي على حركة تتجاوز المخزون المتاح');
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(checked));
  return checked;
}
