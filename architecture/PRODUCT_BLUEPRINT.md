# Product blueprint

## Product principles
Accuracy before breadth; traceability before automation; offline-first; explicit uncertainty; multi-tenant data isolation; least privilege; accessible Arabic/English UX.

## Bounded contexts
1. Identity & tenancy — organizations, sites, roles, audit events.
2. Farm operations — sites, ponds/tanks/cages, production cycles, stocking, sampling, mortality, transfers, harvest.
3. Hatchery — broodstock, spawning batches, eggs, hatch, larval and nursery batches, grading and dispatch.
4. Water quality — parameter catalog, measured observations, calibration metadata, thresholds by species/stage/system, alerts.
5. Nutrition — species profiles, life stages, nutrient requirements, feeding tables, ration events, feed inventory and feed-lot traceability.
6. Feed formulation — ingredients, analysis basis, prices, nutrient matrix, constraints, solver runs, feasibility report, sensitivity analysis.
7. Feed manufacturing — formula version, batch, process parameters, QC, yield, energy, rework and finished lots.
8. Finance — cost centers, purchases, labor, energy, sales, cashflow, contribution margin and break-even.
9. Analytics — FCR variants, SGR, survival, yield, cost/kg, variance and cohort comparisons.

## Architecture
- UI: React + TypeScript; responsive web shell; Capacitor Android; Tauri desktop wrapper.
- Domain: pure TypeScript modules; no UI or database dependency.
- Persistence: SQLite with explicit migrations; repository interfaces; encrypted sync queue.
- Server (optional): PostgreSQL, REST/OpenAPI, tenant-scoped authorization, audit log.
- Optimization: LP/MILP adapter (HiGHS or OR-Tools) with solver version, model hash, constraints and feasibility certificate stored per run.
- Reporting: deterministic PDF/XLSX/CSV exports generated from versioned query snapshots.

## Data classification
Measured observation; derived calculation; estimate; reference value; recommendation; alert. Each record stores units, timestamp, actor/device, source, confidence/status and relevant formula/reference version.

## Release gates
No production release until migrations, backups, offline conflict resolution, security review, formula verification, domain acceptance tests, accessibility, localization, performance and signed builds pass.
