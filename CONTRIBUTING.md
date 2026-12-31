# Contributing

Open an issue for a reproducible defect or a focused change. Use invented
examples and check that all contributions can be shared under [MIT](LICENSE).
Read [Security](SECURITY.md) for confidential reports and our
[code of conduct](CODE_OF_CONDUCT.md).

Use Node.js 24 in a clean checkout. Run `npm test` before installing anything.
For development, run the following from the repository root.

```sh
npm ci --ignore-scripts
npm audit --audit-level=moderate
npx --no-install playwright install chromium
npm run test:browser
npm run check
```

If Chromium is already installed, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`
to its absolute path. CI installs Linux browser dependencies with
`playwright install --with-deps chromium`. On Windows, creating a file symlink
requires Developer Mode or the corresponding privilege.

For each new file, stage it and review its inclusion in
[scripts/release-files.txt](scripts/release-files.txt). The check compares
tracked files with the sorted list, checks UTF-8, LF, trailing whitespace,
local links, JSON parsing, JavaScript syntax and license headers. Use two
spaces for indentation in code and include a focused regression test.

On Linux also follow [release verification](docs/RELEASE.md). Describe the
checks run and any gaps in the pull request. Never commit student information,
secrets or materials copied from another application without permission.
