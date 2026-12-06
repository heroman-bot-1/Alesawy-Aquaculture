# Alesawy Aquaculture 0.11.0

## Added
- Raw-material lot receipt records tied to defined feed ingredients.
- Supplier, receipt/expiry dates, certificate reference, received balance, purchase price and currency.
- Production batch execution with lot-level material consumption.
- Exact 100% inclusion validation and checks for currency consistency, expiry and available stock.
- Finished-product lot code, saleable output, process loss and raw-material cost per saleable kg.
- Backup/restore that rebuilds balances from receipts and historical consumption.
- SQLite tables for raw material lots, production batches and batch lines.

## Verification
- Node test suite: 76 passed, 0 failed.
- SQLite schema: 51 tables created successfully in an in-memory database.
- Full Vite/Android build remains unverified in this environment because React/Capacitor dependencies and Android SDK/Gradle are not installed.

## Known limitations
- Device-local storage only; no server synchronization or concurrent multi-user stock ledger.
- Batch execution currently uses operator-entered allocation percentages and does not automatically import a saved Solver formula snapshot.
- No finished-goods dispatch/recall workflow yet.
