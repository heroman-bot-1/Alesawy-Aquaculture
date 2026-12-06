# Alesawy Aquaculture 0.4.0

## Added
- Production-cycle creation with farm, site, production unit, species, stage, culture system, stocking date, planned harvest date and initial stock.
- Species-dependent stage lists: sandfish keeps its dedicated larval/settlement stages; other species use a general hatchery-to-harvest sequence.
- Optional production-cycle linkage on each daily operation record.
- Per-cycle operational summary: linked record count, sum of entered mortality observations, latest stock count, latest mean weight and calculated latest biomass where both inputs exist.
- Separate cycle JSON backup and restore.
- UI guard against deleting a cycle while linked operational records exist.

## Validation
- `npm test`: 25 passed, 0 failed.
- `node --check` passed for the new cycle store and existing operation store.
- SQLite schema and seed scripts executed successfully: 34 tables and 25 species/groups.

## Limitations
- React/Vite packages are not installed in the build environment; frontend typecheck and production build remain unverified.
- Storage remains browser-local; there is no cloud sync, user login, cross-device backup or IndexedDB migration.
- The current mortality summary adds recorded mortality fields. It is not a deduplicated event ledger; do not repeatedly enter cumulative mortality as if it were a new event.
- Stock movement, transfer, harvest reconciliation, hatchery batch workflows and feed/financial ledgers are not implemented yet.
