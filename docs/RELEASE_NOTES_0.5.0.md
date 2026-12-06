# Alesawy Aquaculture 0.5.0

## Inventory movement ledger
- Added a separate event ledger for stock-in, mortality, harvest, transfer-in, transfer-out and stock-count adjustments.
- Each movement is incremental and date-stamped; the current stock is recalculated from the production cycle's opening stock and ordered events. Cumulative mortality observations in the daily water/operations log are not used as stock movements.
- Events are linked to an existing production cycle. Transfers require a source/destination unit description. Adjustments require an explicit increase/decrease direction.
- Prevents a movement that would create a negative stock balance at its effective date, including when a backdated event is entered.
- Added JSON export/import with schema, duplicate-ID, cycle-link, date and stock-balance validation.
- Added UI screens for balances by cycle and a searchable-by-date event list (manual visual review still required).

## Verification
- Node test suite: 31 passed, 0 failed.
- Frontend build remains unverified because React/Vite dependencies are not installed in the current environment.
- No APK or cloud synchronization is included.

## Important accounting distinction
The ledger's stock balance is derived from incremental movements. The existing daily operations form still contains a "mortality since last record" field for observation/reporting; it is not automatically posted to the ledger, to avoid double counting. Users should enter a mortality event once in the movement ledger when they want it reflected in stock balance.
