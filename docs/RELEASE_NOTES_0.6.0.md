# Alesawy Aquaculture 0.6.0

## Delivered
- Feed product register with species/stage target, physical form, pellet diameter and nutrient fields.
- Nutrient provenance flag (manufacturer, laboratory, estimated, not specified); missing analysis remains null rather than silently imputed.
- Feed lot receipts with manufacture/expiry dates, quantity, unit price, currency and supplier.
- Daily feeding records linked to production cycles and feed lots.
- Daily feed estimate from biomass × feeding rate, recorded actual feed, known uneaten feed, meal count and feed cost.
- Feed lot issue validation prevents consumption beyond received quantity and feeding outside lot date bounds.
- JSON backup/restore for products, lots and feeding records.
- SQL tables for product analyses, receipts and feeding records.

## Validation
- Node test suite: 41 passed, 0 failed.
- SQLite schema executed in-memory successfully: 38 tables.
- ZIP archive integrity checked at packaging time.

## Limitations
- The user interface source is updated, but Vite/TypeScript production build was not run because node_modules are not present in the working environment.
- Feed lot balance is validated against recorded feed issue records; receiving, returns, transfers and physical stocktake are not yet a complete warehouse ledger for feed lots.
- The least-cost formulation optimizer is not implemented in this release. Formula nutrient constraints, ingredient prices, amino acid balance, digestible energy, processing constraints and a validated LP solver are future work.
- No cloud sync, authentication service, signed Android APK, Windows installer or hosted deployment is included.
