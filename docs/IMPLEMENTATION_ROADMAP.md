# Delivery roadmap

## Phase 0 — discovery and evidence
Static APK inventory; function/data catalogue; dynamic test plan; clean-room source/license boundary.

## Phase 1 — platform foundation (completed as prototype)
Repository structure, domain utilities, unit tests, draft SQLite schema, dashboard shell.

## Phase 2 — scientific registry (started)
Extensible species/stage registry; source provenance; water-quality parameter dictionary; initial *Holothuria scabra* hatchery profile. Remaining: richer taxonomy, validated species catalogue, review workflow and local pilot datasets.

## Phase 3 — core farm records (in progress, 0.4.0)
Organization/site/production-unit/cycle/stocking/sampling/mortality/transfer/harvest; local persistence and migrations.

### 0.4.0 delivered
- [x] Create and validate production cycles with farm, site, unit, species, stage, system and stocking details
- [x] Planned harvest date and lifecycle status fields
- [x] Link daily operation records to a production cycle
- [x] Per-cycle summaries for linked records, recorded mortality, latest stock/weight and derived biomass
- [x] Separate cycle JSON backup and restore
- [x] Prevent deletion in the UI when a cycle still has linked operation records
- [ ] Stocking/movement/mortality event ledger with immutable event history
- [ ] IndexedDB migration and schema versioning

## Phase 4 — hatchery and inventory
Broodstock through dispatch; sea cucumber-specific larval stages and settlement; feed/raw-material lots; traceability.

## Phase 5 — formulation and mill
Validated ingredient matrix; LP solver integration; feasibility and sensitivity; extrusion and QC records.

## Phase 6 — finance and analytics
Cost centers, unit economics, reports, dashboards and exports.

## Phase 7 — sync and deployment
Optional server sync, role-based access, Android/desktop packaging, security review, signed release.

Each phase ends with domain-owner acceptance, automated tests, migration/backup test, and a release note.

## Phase 2 progress (0.3.0)
- [x] Local operational record model with required-field and numeric validation
- [x] Browser-local persistence, record deletion, JSON export/import
- [x] Daily site/species/stage/system log UI
- [x] Sea-cucumber-specific benthic fields: sediment organic matter, grain-size estimate, substrate description, depth and current velocity
- [ ] IndexedDB migration and schema versioning
- [ ] Multi-user authentication, encrypted sync and conflict resolution
- [x] Basic production-cycle create/read/update/delete and linked operational summaries
- [ ] Stock movement, feed, harvest and hatchery workflows


## Phase 3 progress — 0.5.0
- [x] Incremental stock movement ledger linked to production cycles
- [x] Chronological stock balance and negative-balance prevention
- [x] Movement backup/restore and UI
- [ ] Paired transfer workflow across two units with atomic posting
- [ ] Biomass sampling and harvest weight/grade/yield records
- [ ] Hatchery batch genealogy and spawning/larval event ledger

## 0.6.0 progress
- [x] Feed product register and nutrient provenance
- [x] Feed lot registration with price and validity dates
- [x] Feeding records linked to production cycles
- [x] Daily ration estimate, actual issue, cost and known uneaten-feed summaries
- [x] JSON backup/restore for feed data
- [ ] Full feed warehouse movement ledger and lot stocktake
- [ ] Feed ingredient analyses and dated supplier pricing UI
- [ ] Least-cost formulation LP solver with feasibility diagnostics and reproducible solver runs
- [ ] Formula approval/versioning and extrusion/process constraints

## 0.7.0 progress — ingredient engineering and LP
- [x] Ingredient records with traceable analytical source and basis.
- [x] As-fed / dry-matter conversion helper.
- [x] Weighted nutrient composition and raw-material cost calculation.
- [x] Two-phase simplex continuous LP for least-cost blending.
- [x] Ingredient min/max inclusion and nutrient min/max constraints.
- [x] Mixed currency/basis and missing-analysis safeguards.
- [ ] Ingredient management UI and supplier price history UI.
- [ ] Formula version approval workflow and saved solver runs.
- [ ] Extrusion/process constraints, premix constraints and physical-quality validation.
- [ ] Benchmark solver against independent LP software and larger ingredient matrices.


## 0.8.0 progress — formulation workspace and Android preparation
- [x] Arabic ingredient and least-cost formulation UI integrated with domain solver.
- [x] Nutrient min/max constraint editor and solver result checks.
- [x] Local immutable solver input/result snapshots and ingredient backup/restore.
- [x] Dry-matter to as-fed normalization using raw-material moisture.
- [x] Capacitor configuration and Android build documentation.
- [ ] Install dependencies and verify production web build/typecheck.
- [ ] Generate native Android project, assemble APK, sign release and test on physical device.
- [ ] Connect UI snapshots to persistent SQL/backend service.
- [ ] Add twin-screw extrusion, factory manufacturing cost and pellet QC constraints.


## 0.9.0 progress — feed mill and process quality
- [x] Manufacturing cost calculator with energy, labor, maintenance, overhead, packaging, additives and saleable yield.
- [x] Twin-screw extrusion run log with optional OEM/trial reference windows and deviation flags.
- [x] Pellet QC sample records linked to extrusion runs; configurable targets for moisture, diameter, bulk density, PDI, water stability, floatability and fines.
- [x] Mill JSON backup/restore and SQL schema.
- [ ] Connect mill records to normalized SQL persistence and ingredient/formulation batches.
- [ ] Validate process windows against the selected extruder OEM manuals and site commissioning trials.
- [ ] Add OEE, downtime, throughput loss, dryer energy, coating/vacuum process and batch genealogy.
- [ ] Build and smoke-test APK on physical Android devices.


## 0.11.0 completed
- Raw-material lot receipt and balance tracking.
- Production batch execution using actual raw-material lot allocations.
- Stock deduction, expiry/currency/inclusion validation, finished-lot traceability and raw-material cost per saleable kg.
- Backup/restore with stock-balance reconstruction from consumption history.

## Next controls
- Multi-warehouse and inter-warehouse transfers, stock counts and FIFO/FEFO allocation suggestions.
- Finished-goods dispatch, customer orders, returns and recall tracing.
- Role-based access, audit log and server-backed transactional stock ledger before multi-user deployment.
