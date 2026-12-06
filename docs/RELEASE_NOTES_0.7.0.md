# Alesawy Aquaculture 0.7.0

## Added
- Feed ingredient domain module with analysis provenance, supplier, currency, inclusion bounds and analytical basis.
- Nutrient fields: CP, lipid, fiber, ash, moisture, digestible energy, lysine, methionine, calcium and available phosphorus.
- As-fed / dry-matter conversion and weighted formula composition/cost calculations.
- Two-phase simplex LP solver minimizing raw-material cost under mass balance, nutrient min/max and ingredient inclusion bounds.
- SQLite tables for ingredients, ingredient analyses, price history, formulation headers, lines and constraints.

## Solver scope and limitations
The solver is a continuous linear-programming model. It does not yet include manufacturing/extrusion constraints, pellet quality, water stability, digestibility validation, premix compatibility or feeding-trial outcomes. Results are not production-approved feed formulas. Inputs must use one currency and one analytical basis; required nutrient analyses must be present.

## Verification
- Node test suite and SQLite schema verification are required for this release.
- React/Vite production build, Android/Desktop packaging and field validation remain unverified.
