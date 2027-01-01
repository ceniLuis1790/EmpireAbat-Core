# Test guide · Проверки

## Without third-party modules

Use a fresh checkout. Run `npm test` before installing development packages.
The [workflow](../.github/workflows/checks.yml) selects Node 22, 24 and 26
on Linux and Node 24 on Windows and macOS. This list describes intended CI
coverage. See [actual runs](https://github.com/ceniLuis1790/EmpireAbat-Core/actions) for results by commit.
Symlink tests on Windows require permission to create symbolic links.

- [Server](../tests/core.test.js) covers the original API, manifest copy,
  Unicode byte counts, link refusal, path decoding, methods and headers.
- [CLI](../tests/cli.test.js) checks help, version, startup from another
  folder, file selection, busy ports, invalid input and shutdown.
- [Media](../tests/media.test.js) checks byte boundaries, MIME and HEAD,
  invalid headers and a valid request afterwards. These are local fixtures.

## Browser and repository

Use Node 24. Install locked development dependencies without install
scripts. The audit contacts the npm registry. The application does not.

```sh
npm ci --ignore-scripts
npm audit --audit-level=moderate
npm run check
```

Run `npm run test:browser` with the Playwright browser installed. For
an existing Chromium installation on Linux one tested invocation is

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:browser
```

The [CI jobs](../.github/workflows/checks.yml) provision browsers separately
on Linux. `PLAYWRIGHT_BROWSER` selects `chromium` (default), `firefox`
or `webkit`. Firefox and WebKit require the corresponding Playwright builds.
Browser engine tests and touch emulation do not establish physical device
compatibility.

The [suite](../tests/browser.mjs) rejects unlisted network requests.
It exercises keyboard and touch input, switching interface languages,
rendering JSON as text, retry after malformed data, layout widths from
320 to 1280 CSS pixels and the four-file static site under a subpath.
The static test intercepts the requests locally. It cannot verify a live
Pages deployment. For manual review, tab through the controls, open an
answer, choose both an incorrect and a correct option, compare Ӏ with I
and check that the choice persists across a language switch.

## Release and compatibility

On Linux run `npm run test:release`. It builds both source formats and
a local npm archive, checks the file lists and ZIP Unicode flags, exercises
extracted copies, rebuilds them and compares bytes. A separate consumer
installs the tarball offline, starts the CLI and removes it. See
[release verification](RELEASE.md) for tooling. The original v0.1.0 server
tests and example launcher remain in this repository. A successful test
run establishes the tested inputs and toolchain only.

## По-русски

В чистой копии до установки зависимостей выполните `npm test`. Тесты
создают временные уроки, проверяют имена, ссылки, заголовки, медиафайлы,
параметры командной строки и остановку. На Windows нужны права на создание
символических ссылок.

Для браузерных тестов выполните команды раздела [Browser and repository](#browser-and-repository).
Для системного Chromium в Linux укажите полный путь, для Firefox и WebKit
нужны сборки Playwright. Движок выбирается через `PLAYWRIGHT_BROWSER`.
Проверьте клавиатуру, сенсорный ввод, поворот экрана, смену языка, ответы
и повторную загрузку после ошибки. Эмуляция не заменяет проверку на устройстве.
В Linux выполните `npm run test:release` для проверки установки и повторной
сборки. Сверяйте результат с конкретным коммитом в [Actions](https://github.com/ceniLuis1790/EmpireAbat-Core/actions).
