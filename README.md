# Alesawy Aquaculture — Independent foundation

A clean-room, offline-first aquaculture operations platform. The supplied APK was used only as a behavioral reference. This repository does not copy its branding, artwork, source, text, or proprietary datasets.

## Product scope
- Multi-farm and multi-site operations
- 25 starter species/groups: the 24 entries from the reference selector plus sandfish sea cucumber; finfish, shrimp and other marine/brackish/freshwater taxa
- Dedicated sea cucumber profile: sandfish (*Holothuria scabra*) with stage-specific hatchery references and benthic nursery/grow-out monitoring
- Hatchery, nursery, grow-out, water quality, feeding, nutrition, feed mill, inventory, finance and analytics
- Arabic RTL and English LTR
- Android + Web + Desktop targets
- Offline-first local operation with optional encrypted synchronization

## Current status
**Foundation prototype 0.12.0 — not production-ready.** Includes the branded dashboard shell, calculation utilities, a 25-entry species registry and a species-scoped sea cucumber profile, SQL seed data, a local operational log, production-cycle management linked to operational records, separate JSON backup/restore for operations and cycles, and automated tests. The draft SQLite schema supports farm operations, hatchery, water quality, feed formulation, feed mill, inventory and finance. Operational records and production cycles currently store data in browser local storage on the current device; they are not cloud-synced. Cycle summaries calculate latest biomass only when both stock count and mean weight are recorded together. Authentication, multi-device synchronization, verified feed least-cost optimization, full hatchery workflows, PDF/XLSX reports, and signed installers remain future work.

## Sea cucumber scientific data policy
The initial species profile is sandfish (*Holothuria scabra*), not a generic profile for every holothurian. Hatchery references include larval water temperature 26–30 °C, salinity 28–33 ppt, egg incubation temperature 27–29 °C, egg loading guidance below 500 eggs/L, and 20–30% larval-tank water exchange every two days, all attributed to SEAFDEC/AQD sources and scoped to the relevant hatchery stages. DO, pH, TAN, nitrite, sediment organic matter, water depth and current are tracked, but no universal numeric action limits are preloaded where evidence has not been validated for the exact species, stage and production system. Sediment particle-size distribution and benthic food availability are explicit nursery/grow-out considerations.

References:
- Altamirano & Rodriguez (2022), SEAFDEC/AQD, *Hatchery Production of Sea Cucumbers (Sandfish Holothuria scabra)*: https://repository.seafdec.org.ph/handle/20.500.12066/7026
- SEAFDEC/AQD, *Farming Sea Cucumber*: https://www.seafdec.org.ph/sea-cucumber/
- Hanny et al. (2020), *Water Quality Assessment and Monitoring of Closed Rearing System of the Sea Cucumber Holothuria scabra*: https://doi.org/10.29037/ajstd.624

## Operational log (0.5.0)
The daily log records site, species, stage, culture system, unit, optional linked production cycle, date, stock, mortality, mean weight, water temperature, salinity, dissolved oxygen, pH, TAN and nitrite. When sandfish is selected, it also exposes sediment organic matter, sediment grain-size estimate, substrate description, water depth and current velocity. Records can be deleted and exported/imported as JSON backups. Data stay in the current browser/device local storage; clearing browser data or changing devices can remove access, so export backups regularly.

## Run
Node.js 20+ and npm:
```bash
npm install
npm test
npm run dev
```

## Build
```bash
npm run typecheck
npm run build
```

## Engineering rules
1. No biological recommendation without species, life stage, system type, measured context, source, units, and review status.
2. Distinguish measured, calculated, estimated, and recommended values.
3. Store formula versions and source provenance with outputs.
4. Use UTC timestamps internally and localize display.
5. Keep calculations pure and test them independently of UI.
6. Never present apparent FCR as mortality-corrected economic FCR unless required data exist.
7. Never label a feed mix “least cost” unless a verified optimization solver returned a feasible optimum under explicit constraints.
8. Do not transfer a parameter range between sea cucumber species or from hatchery to grow-out without evidence.

See `docs/TECHNICAL_AUDIT.md`, `docs/SPECIES_CATALOG.md`, `docs/SEA_CUCUMBER_PROFILE.md`, `architecture/PRODUCT_BLUEPRINT.md`, and `docs/QUALITY_GATES.md`.


## Production cycles (0.5.0)
Create production cycles by farm, site, unit, species, life stage and culture system, with stocking date, planned harvest date, initial stock and optional initial mean weight. Daily operational records can be linked to a cycle. The cycle view summarizes linked record count, sum of recorded mortality entries, latest recorded stock and mean weight, and calculated biomass when both latest values exist. The mortality sum is a sum of entered observations, not a deduplicated biological mortality estimate; users should avoid entering cumulative mortality repeatedly. Cycle JSON backup is separate from the operational-log backup in this prototype.


## 0.5.0 — Inventory movement ledger

The movement ledger records incremental stock-in, mortality, harvest, transfers and stock adjustments against a production cycle. Stock balances are recalculated from dated events rather than summing cumulative readings. Daily operations mortality observations are kept separate and are not automatically posted. See `docs/RELEASE_NOTES_0.5.0.md`.

## Feed management (0.6.0)
The application source now includes a feed-management workspace for registering commercial feed products, recording feed lots and prices, and logging feeding events against production cycles. Daily feed estimates use biomass × feeding rate; actual feed and known uneaten feed are stored separately. Nutrient provenance is explicit, and missing values are not silently filled. This release does not yet include a least-cost LP solver or a production Android/Desktop build.

## Feed ingredient engineering and LP formulation (0.8.0)
- Ingredient records capture category, price/currency, supplier, analysis basis (`as_fed` or `dry_matter`), source/date and inclusion bounds.
- Nutrient matrix supports crude protein/lipid/fiber/ash/moisture, digestible energy, lysine, methionine, calcium and available phosphorus.
- Includes basis conversion helpers and weighted formulation composition/cost calculations.
- Includes a two-phase simplex LP solver for continuous least-cost blending with 100% mass balance, nutrient minimum/maximum constraints and ingredient inclusion bounds.
- Solver rejects mixed currencies, mixed analytical bases and missing nutrient values required by constraints. It reports infeasible/unbounded statuses and exposes limitations.
- Important: LP output is a mathematical raw-material-cost optimum only. It does not yet model extrusion, pellet durability, water stability, digestibility validation, process limits, premix compatibility or feeding-trial performance. No formula is production-approved by solver output alone.


## 0.9.0 — Feed mill cost, Twin Screw process and pellet QC
The Arabic formulation workspace is integrated with ingredient management and the least-cost LP engine. Users can enter raw-material analyses and prices, define nutrient min/max bounds, run the solver, review inclusion percentages and nutrient checks, and save a local snapshot of the exact inputs and result. Dry-matter nutrient analyses are normalized to as-fed using ingredient moisture; moisture is required for this conversion.

Capacitor 7 configuration is included for Android (`com.alesawy.aquaculture`), together with a web manifest, service worker and `docs/ANDROID_BUILD.md`. This repository snapshot does not contain a generated native `android/` project or APK: Android SDK/Gradle were unavailable and npm registry access failed in the build environment. Follow the Android build guide in an environment with Android Studio and run `npx cap add android`, `npx cap sync android`, then assemble the debug APK.

The current formulation UI persists ingredient data and solver snapshots in localStorage. The SQL schema includes a solver-run snapshot table, but the UI has not yet been connected to a database service. The optimization objective remains raw-material cost only and is not an approved production recipe.


## 0.9.0 — Feed mill operations
- Manufacturing cost calculator separates raw-material cost, electricity, labor, maintenance, overhead, packaging and additives; saleable-output cost is adjusted by recorded yield.
- Twin-screw extrusion run records capture feed rate, screw speed, drive load, conditioner/barrel/die/dryer values and coating rate. User-entered reference ranges can flag deviations; no universal operating setpoints are imposed.
- Pellet QC samples link to an extrusion run and can compare moisture, pellet diameter, bulk density, PDI, water stability, floatability and fines against user-entered targets and test methods. A sample with no configured targets is not marked as passing.
- Mill records support local persistence and JSON backup/restore.
- This release does not certify product quality, validate an OEM process window, or replace laboratory methods and feeding trials.


## 0.10.0 — Mill shift OEE and energy intensity
- Shift reporting calculates availability, performance, quality and OEE using explicit planned-stop and unplanned-downtime definitions.
- Captures rated line speed, total/good/scrap output and measured electricity use. kWh/ton is left unavailable when the meter value is missing.
- Performance above nominal rate is flagged for review rather than clipped; no generic OEE target is imposed.
- Shift reports are stored locally and included in mill JSON backup/restore. Older 0.9.0 mill backups remain importable.
- SQL schema now includes the shift-report table. See `docs/RELEASE_NOTES_0.10.0.md`.


## Version 0.11.0 — production traceability
- Raw-material receipt lots are linked to ingredient records and include supplier, expiry, purchase price, currency and certificate reference.
- Production batches consume selected raw-material lots, enforce 100% formula inclusion, prevent expired/insufficient stock use, and calculate raw-material cost per saleable kilogram.
- Finished product lot codes and production-batch snapshots are retained for traceability.
- Import reconstructs raw-material balances from receipt quantities and batch consumption history rather than trusting imported balances.
- This is device-local storage; it is not a multi-user ERP ledger and does not yet synchronize stock across devices.


## 0.12.0 — beginner Android packaging
- Added an Arabic beginner guide at `START-HERE-AR.md` with a GitHub Actions route that does not require writing code, plus a Windows local build route.
- Added `BUILD-APK-WINDOWS.bat` and a PowerShell build script that checks prerequisites, installs dependencies, runs tests, builds the web app, syncs Capacitor and creates a debug APK.
- Updated GitHub Actions to install Android SDK platform/build tools, run tests, build the web app, generate the Capacitor Android project and upload a verified non-empty debug APK artifact.
- This release still does not include a prebuilt APK. A successful GitHub Actions run or local build is required to produce it. The debug APK is for testing, not a signed Play Store release.
