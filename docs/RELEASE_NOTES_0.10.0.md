# Alesawy Aquaculture 0.10.0 — Shift performance and OEE

## Added
- Shift-level OEE calculation: availability, performance, quality and combined OEE.
- Planned and unplanned downtime separated explicitly.
- Specific energy consumption reported as kWh per metric tonne of total output; it remains unavailable when the meter reading is not entered (missing is not treated as zero).
- Scrap/rejected output recorded separately from good product.
- Shift reports stored locally and included in mill JSON backup/restore.
- Backward-compatible import of 0.9.0 mill backups without shift reports.
- UI form and report history in the feed-mill workspace.

## Calculation conventions
- Planned production time = shift duration − planned stops.
- Operating time = planned production time − unplanned downtime.
- Availability = operating time / planned production time.
- Performance = total output / (rated kg/hour × operating hours).
- Quality = good output / total output.
- OEE = availability × performance × quality.
- Energy intensity = kWh / tonnes of total output.

## Validation
- Rejects invalid dates, impossible downtime, good output greater than total output, scrap greater than nonconforming output, and invalid rated speed.
- Performance or OEE above 100% is flagged for review rather than silently clamped.
- No benchmark OEE target is imposed; rated line capacity and shift definitions must match the actual OEM/site standard.

## Limitations
- OEE is a shift summary and currently does not classify individual downtime events or automatically ingest PLC/SCADA data.
- The app remains offline/local-storage based; no multi-user synchronization is implied.
- APK, release signing and physical-device testing remain separate build gates.
