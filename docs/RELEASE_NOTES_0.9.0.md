# Alesawy Aquaculture 0.9.0 — Feed mill operations

## Added
- Manufacturing cost calculator with saleable yield adjustment and cost breakdown.
- Twin-screw extrusion batch log with operator-entered process reference windows and deviation flags.
- Pellet QC samples linked to extrusion runs, with configurable target ranges and method/reference capture.
- Local mill data persistence and JSON backup/restore.
- Three SQLite tables for manufacturing cost runs, twin-screw runs and pellet QC samples.

## Validation
- Node domain tests cover manufacturing cost arithmetic, yield, run validation, deviation flags, QC target comparisons and backup/restore.
- SQLite schema is executed in-memory as a migration/syntax smoke test.
- Production web build and native APK are not verified in this environment because npm dependencies could not be installed and Android SDK/Gradle are not present.

## Important limitations
- No default extrusion setpoints or universal PDI/water-stability limits are asserted.
- User must enter applicable OEM/site-trial references and laboratory methods.
- Cost calculation is a planning estimate; add depreciation, finance, taxes, freight, scrap/rework and other site-specific cost centers if they apply.
- The app remains a development prototype, not a certified production system.
