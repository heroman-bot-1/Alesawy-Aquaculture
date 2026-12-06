# Security and privacy baseline

- Keep organization and site scoping in every repository query; enforce tenant checks on the server too.
- Treat offline device storage as exposed if the device is rooted, compromised, or unlocked. Encrypt sensitive local records and backups before production.
- Do not store passwords, API keys, or service credentials in the web bundle or APK assets.
- Use explicit role permissions, audit trails, device/session revocation and secure sync transport.
- Minimize personal data; establish retention and export/delete policies before launch.
- Perform dependency/SBOM scanning, Android permission review, threat modeling and penetration testing before production release.
