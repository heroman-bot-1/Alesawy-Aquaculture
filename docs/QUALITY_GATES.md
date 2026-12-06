# Quality gates and definition of done

## Scientific/data gate
- Every biological threshold has species, life stage, production system, units, reference, publication year, geography/context and reviewer status.
- No interpolation across species or production systems without an explicit documented model.
- Unknown/unsupported values render as unavailable, not silently defaulted.

## Calculation gate
- Unit tests, boundary tests, property tests and independent reference calculations.
- Explicit handling of zero denominators, missing samples, mortality, transfers and partial harvests.
- Formula ID/version and input snapshot retained with every saved result.

## Persistence gate
- CRUD, restart persistence, backup/restore, migration rollback strategy and corruption recovery tested.
- Offline writes are durable; sync conflicts are visible and never silently overwrite records.

## Security gate
- Threat model, dependency audit, permissions review, secret scanning, encryption at rest for sensitive data, secure transport, role tests and tenant-isolation tests.
- No secrets embedded in mobile/web bundles.

## UX gate
- Arabic RTL and English LTR review; keyboard and screen-reader accessibility; mobile touch targets; clear units and error messages.

## Release gate
- Reproducible builds, signed Android artifact, desktop packaging, SBOM, changelog, migration notes, backup/restore guide and rollback plan.
