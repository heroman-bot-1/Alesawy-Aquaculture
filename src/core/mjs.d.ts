declare module '*.mjs' {
  export const sandfishProfile: {
    id: string; scientificName: string; commonNameEn: string; commonNameAr: string;
    taxonGroup: string; waterType: string; feedingMode: string;
    monitoredParameters: Array<{code:string;ar:string;unit:string;reference:string;stage:string;evidence:string;note:string}>;
    hatcheryProtocol: {seawater:string;larvalFeed:string[];nurseryTransfer:string;notes:string};
    references: Array<{citation:string;url:string;year:number|null}>;
  };
  export function getSandfishParameter(code:string): unknown;
}
declare module '*.mjs' {
  export const speciesRegistry: Array<{
    id:string; commonNameAr:string; commonNameEn:string; scientificName:string;
    taxonGroup:string; waterCompatibility:string;
  }>;
}
declare module '*.mjs' {
  export function loadOperations(): any[];
  export function saveOperation(input: Record<string, any>): any;
  export function deleteOperation(id: string): any[];
  export function exportOperations(): string;
  export function importOperations(json: string): any[];
}

declare module '*.mjs' {
  export function loadCycles(): any[];
  export function saveCycle(input: Record<string, any>): any;
  export function updateCycle(id: string, changes: Record<string, any>): any;
  export function deleteCycle(id: string): any[];
  export function exportCycles(): string;
  export function importCycles(json: string): any[];
  export function summarizeCycles(cycles: any[], operations?: any[]): any[];
}
declare module '*.mjs' {
  export const EVENT_TYPES: readonly string[];
  export function loadInventoryEvents(): any[];
  export function saveInventoryEvent(input: Record<string, any>, cycles: any[]): any;
  export function deleteInventoryEvent(id: string): any[];
  export function calculateCycleStock(cycle: any, events?: any[]): any;
  export function summarizeInventory(cycles: any[], events?: any[]): any[];
  export function exportInventoryEvents(): string;
  export function importInventoryEvents(json: string, cycles: any[]): any[];
}
declare module '*.mjs' {
  export function createFeedProduct(input: Record<string, any>): any;
  export function loadFeedProducts(): any[];
  export function saveFeedProduct(input: Record<string, any>): any;
  export function createFeedLot(input: Record<string, any>, products: any[]): any;
  export function loadFeedLots(): any[];
  export function saveFeedLot(input: Record<string, any>, products: any[]): any;
  export function calculateDailyFeed(biomassKg: number, feedingRatePct: number): number;
  export function createFeedingRecord(input: Record<string, any>, cycles: any[], lots: any[]): any;
  export function loadFeedingRecords(): any[];
  export function saveFeedingRecord(input: Record<string, any>, cycles: any[], lots: any[]): any;
  export function summarizeFeeding(cycleId: string, records?: any[]): any;
  export function calculateApparentFcr(feedConsumedKg: number, biomassGainKg: number): number;
  export function exportFeedData(): string;
  export function importFeedData(json: string, cycles: any[]): any;
}
declare module '*.mjs' {
  export function createIngredient(input: Record<string, any>): any;
  export function saveIngredient(input: Record<string, any>): any;
  export function loadIngredients(): any[];
  export function convertNutrientBasis(valuePct: number, moisturePct: number, from: string, to: string): number;
  export function calculateFormulaComposition(ingredients: any[], inclusionPct: number[]): any;
  export function solveLeastCostFormulation(ingredients: any[], requirements: any[], options?: any): any;
  export function exportFormulationData(): string;
  export function importFormulationData(json: string): any[];
}
declare module '*.mjs' {
  export function calculateManufacturingCost(input: Record<string, any>): any;
  export function createExtrusionRun(input: Record<string, any>): any;
  export function createPelletQcSample(input: Record<string, any>): any;
  export function loadManufacturingCosts(): any[];
  export function loadExtrusionRuns(): any[];
  export function saveExtrusionRun(input: Record<string, any>): any;
  export function loadPelletQcSamples(): any[];
  export function savePelletQcSample(input: Record<string, any>): any;
  export function exportMillData(): string;
  export function importMillData(json: string): any;
}
declare module '*.mjs' {
  export function saveManufacturingCost(input: Record<string, any>): any;
}

declare module '*.mjs' {
  export function saveShiftReport(input: Record<string, any>): any;
  export function loadShiftReports(): any[];
}
declare module '*.mjs' {
  export function loadRawMaterialLots(): any[];
  export function saveRawMaterialLot(input: Record<string, any>): any;
  export function loadProductionBatches(): any[];
  export function saveProductionBatch(input: Record<string, any>): any;
  export function exportProductionTraceability(): string;
  export function importProductionTraceability(json: string): any;
}
