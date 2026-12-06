# Architecture decision records

## ADR-001 — Clean-room implementation
Decision: implement independently, using the supplied APK only as a functional reference. Reason: the user selected an independent product and did not assert rights to reproduce proprietary assets or code.

## ADR-002 — Offline-first local persistence
Decision: SQLite-backed local data model with explicit migrations and optional later sync. Reason: farm sites may have unreliable connectivity. Encryption, sync conflict handling and device recovery are mandatory release gates.

## ADR-003 — Pure calculation core
Decision: formulas live outside UI and persistence layers. Reason: deterministic unit testing and reuse across Android, Web and Desktop.

## ADR-004 — Evidence provenance
Decision: biological reference values require species/stage/system/unit/source/evidence grade. Reason: avoid unsafe universal recommendations across diverse taxa and production environments.
