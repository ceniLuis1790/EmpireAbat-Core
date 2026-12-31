# Maintaining EmpireAbat Core

- Keep runtime code on Node built-ins and IPv4 loopback. Preserve explicit
  file selection, exact Unicode names, security headers and offline examples.
- Use only original or appropriately licensed contributions. Preserve MIT.
  Never import a textbook, editor project, private report, student record,
  secret or third-party binary into this repository or release archives.
- Add a focused regression test for behavior changes. Run npm test without
  installed dependencies, then follow CONTRIBUTING.md for browser checks.
- Review each new tracked path and maintain scripts/release-files.txt.
  Run npm run check and the Linux tests in docs/RELEASE.md before release.
- Keep English and Russian usage instructions consistent. State what was
  actually tested. Never treat demos, CI runs or maintainer activity as
  evidence of independent adoption.
