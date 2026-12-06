# Alesawy Aquaculture 0.8.0 — Formulation UI and Android preparation

## Delivered in source
- Added an Arabic RTL feed formulation workspace integrated with the 0.7.0 ingredient store and least-cost LP solver.
- Added ingredient entry for price, currency, supplier, analysis source/date, analysis basis, inclusion bounds and nutrient analyses.
- Added nutrient min/max constraint editor, solver execution, ingredient inclusion results, nutrient-check display and infeasible/unbounded feedback.
- Added export/import for ingredient data and local saving of immutable solver-run snapshots containing the exact ingredient, price, analysis, constraint and result inputs.
- Added min/max and empty-constraint validation to the solver.
- Normalizes dry-matter nutrient values to as-fed for formulation calculations using each ingredient's moisture; DE is adjusted by dry-matter fraction. Moisture is therefore required for dry-matter-based ingredients.
- Added SQLite solver-run snapshot table; the current prototype UI snapshot store remains local browser storage and is not yet connected to the SQL database.
- Added Capacitor 7 configuration, Android application ID, PWA shell manifest/service worker and Android build instructions.

## Verification
- Node automated tests: 54 passed, 0 failed.
- SQLite schema: 44 tables; schema executes successfully in an in-memory SQLite database.
- TSX syntax transpilation: 0 syntax diagnostics.
- React/Vite production build and full TypeScript typecheck were not run because npm dependencies could not be downloaded in this environment.
- Android SDK and Gradle are not installed in this environment. Native Android project generation, APK assembly, signing and device installation tests are not completed.

## Limitations
- Solver objective is raw-material cost only; manufacturing cost, twin-screw extrusion constraints, premix rules, pellet durability, water stability, floatability, digestibility and feeding-trial validation remain future work.
- Local snapshots are stored in browser/device localStorage. SQL schema exists but the current UI is not yet connected to a backend/database.
- No signed production APK is included in this release.
