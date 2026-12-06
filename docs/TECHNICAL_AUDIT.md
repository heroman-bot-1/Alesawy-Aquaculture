# APK static audit — Monier Aquaculture v2.0.2 release

## Scope and method
The supplied APK was unpacked as a ZIP container and its packaged web asset `assets/public/index.html` was inspected as text. This is a **static inspection only**. No emulator/device execution, network interception, backend inspection, Android signing verification, or source-map reconstruction was performed. Findings below must not be read as runtime test results.

## Directly observed facts
- APK file supplied: `Monier-Aquaculture-v2.0.2-release.apk`; file size observed in the working environment: 7,493,060 bytes.
- Packaged web entry point: `assets/public/index.html`, 332,226 characters when decoded as UTF-8 with replacement for invalid bytes.
- The packaged page includes references to Capacitor and a `window.Capacitor` App plugin back-button handler.
- The page declares `APP_VER="1.3.0"` while the delivered APK filename carries `v2.0.2`. This is a version-label discrepancy; it does not establish which release is functionally correct.
- The inspected HTML uses browser `localStorage` through `lsGet` / `lsSet`. Keys directly found at those call sites: `mq-cur`, `mq-fs`, `mq-id`, `mq-ping`, `mq-stat`, `mq-theme`.
- In the inspected HTML text, literal occurrences of `indexedDB` and `sqlite` were not found. This does not rule out native plugins or external services elsewhere in the APK.
- The packaged page includes named functions for `GROW`, `ECON`, `FARM`, `TL`, `FEED`, `fcr`, `amm`, `sch`, `buildHome`, `ping`, and navigation/translation helpers. This confirms code paths by name, not correctness of their outputs.
- The packaged HTML contains content/identifiers associated with FCR, SGR, TAN, NH3, biomass, ponds, species, feeding, and feed ingredients.
- A function named `FEED` and ingredient-related content are present. The static scan did not establish a linear-programming optimizer or least-cost solver.
- No function named `hatchery` was found in the extracted HTML's named function declarations. This does not prove the app has no hatchery-related content.

## Risks / items requiring dynamic validation
1. Verify every formula against independent hand-calculated reference cases, including mortality and uneaten-feed treatment in FCR.
2. Verify whether user-created feed mixes, farm records, and history persist after app restart, Android process death, app update, and storage clearing.
3. Verify data export/import, backup/restore, and schema migration.
4. Verify all species/production-stage tables, units, sources, dates, and environmental assumptions.
5. Verify if any remote endpoints, analytics, or cloud storage are active; the static page has a blank `STATS_URL` declaration but that alone does not prove no other network traffic.
6. Test on supported Android versions and screen sizes; inspect accessibility, RTL, localization, and offline behavior.
7. Inspect Android manifest, permissions, signing, native plugins, and dependency/SBOM security before any production distribution.

## Important correction to earlier claims
The current static evidence does **not** prove that all of the previously listed features are implemented correctly, nor does it prove that the application has no database anywhere in its native package. It proves only the observations listed above. Runtime verification remains outstanding.

## Clean-room boundary
The new project is independently authored. The APK is treated as a behavioral reference only. Do not copy its branding, artwork, proprietary text, source, or datasets unless the rights holder grants permission.
