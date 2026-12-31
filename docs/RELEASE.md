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

Use the version in package.json for the tag. Publish the release notes from
[the changelog](../CHANGELOG.md). When uploading local builds, include both
archives and SHA256SUMS and check the downloaded bytes against the originals.

Version [0.1.0](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.1.0)
uses GitHub's automatic source archives. Verify the tree of each download
against the release commit and record measured hashes in the notes separately
for tag downloads, commit downloads and local builds. Compression and root
directory names vary by source. GitHub may regenerate its archives. There is
no npm publication. Follow the [current installation guide](INSTALL.md).
