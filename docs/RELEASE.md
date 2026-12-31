# Release verification

Build on Linux with Node 24, GNU tar, gzip, Info-ZIP zip and unzip.
Use a fresh checkout of the intended commit. Run the server tests first,
then the [browser and development checks](../CONTRIBUTING.md).

```sh
npm run check
npm run test:release
npm run release
(cd dist && sha256sum --check SHA256SUMS)
```

The [allowlist](../scripts/release-files.txt) records every approved path.
Review the diff, licensing and actual bytes before updating it. The list
includes code, tests, demo files, release scripts, CI, project documentation
and MIT. It excludes dependencies, browser binaries, user lessons and build
output. Review the history with Gitleaks and confirm all CI jobs for the
exact commit. Do not tag an unrelated repository.

The builder stages reviewed bytes with a fixed timestamp and file mode,
orders paths, fixes tar ownership and enables UTF-8 ZIP names. The test
compares every extracted file and runs the standalone tests with no Git or
node_modules. A second build in each extracted tree must yield identical
archives and checksums. Compare with the same packaging toolchain. Different
compression tools or versions may produce different bytes.

Use the version in package.json for the tag. Publish the .tar.gz, .zip and
SHA256SUMS together with notes from [the changelog](../CHANGELOG.md). Download
the posted assets again and check them against the local hashes. The hashes
do not cover automatic GitHub source snapshots. There is no npm publication.
