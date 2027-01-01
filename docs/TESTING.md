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
- [Desktop](../desktop/tests/desktop.test.js) covers the import schema, media
  allowlist, backup integrity, link rejection, profile lock, stale tabs,
  permission checks, final save and shutdown. It uses disposable folders.
  Run just these tests with `npm run test:desktop`.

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
320 to 1440 CSS pixels and the four-file static site under a subpath.
The [Desktop suite](../desktop/tests/browser.mjs) also exercises bookmarks,
notes, restart, media, export, restore and removal, with an explicit request
list. The static test intercepts requests locally by default. For a live
comparison use `node tests/browser.mjs --verify-pages` with the matching
source revision. This requests only the four files on GitHub Pages and
requires HTTP 200 and a byte match before running the browser checks.
`node tests/registry.mjs` separately reads the public npm 0.2.0 metadata,
checks its integrity value and reports HTML and counter availability. These
network checks are tests by the project. Exclude them from adoption claims.
For manual review, tab through the controls, open an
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

## Windows verification

The first [Windows Server 2025 job](https://github.com/ceniLuis1790/EmpireAbat-Core/actions/runs/53139487470/job/164554319625)
for this preview passed installation, an existing-folder check, the Edge
exercise flow, a restart, shutdown, removal, the portable launcher check
and the extracted ZIP. The [smoke test](../desktop/tests/windows-smoke.mjs)
hides Node from the application PATH and blocks off-device page requests.
The runner has development tools and network access. The test substitutes
a private pipe for the default browser handoff. Check the latest commit's
run separately.

### Clean client test for adult reviewers

Use a disposable supported Windows x64 environment with a current default
browser, a standard user, no separate Node or Construct, and the reviewed
[Desktop build](DESKTOP.md). Use invented text and authorized small media.

1. Record OS edition, build, architecture, browser and SHA-256. Stop on any
   signature warning or security block and report it without personal data.
2. Disconnect the test VM from the network while retaining loopback. Install
   with the GUI. Check the Start shortcut, first launch and the default
   browser handoff. Test with 4173 occupied in a controlled environment.
3. Exercise all three lessons, change language, use previous, retry,
   bookmark and add a note. Exit and restart. Close a tab, then simulate
   a browser failure and check that the service eventually exits.
4. Import the [sample](../desktop/example/lesson.json). Try allowed local
   media and deliberately omit one listed file. A missing file should show
   an error. Export, remove the test lesson, restore the copy and compare.
5. Check browser requests and the process list. Run the portable versions
   from a local path with spaces and `кӀ`. Confirm that all variants use
   the same profile. Uninstall. Check the shortcut, process, app directory,
   unrelated files and preserved profile data separately.
6. Send a [voluntary report](FEEDBACK.md) with pass, fail or untested per
   item. A user-interface test and a classroom deployment are separate.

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

### Проверка автономного приложения

Тесты Desktop входят в `npm test` и `npm run test:browser`.
Для сверки [сайта](https://ceniluis1790.github.io/EmpireAbat-Core/) с исходниками
именно опубликованной версии выполните `node tests/browser.mjs --verify-pages`.
Команда `node tests/registry.mjs` читает общедоступные сведения npm.
Запросы тестов не учитывайте как независимое применение.

На Windows Server 2025 проверены установка и удаление, Edge, повторный
запуск и переносные варианты. На Windows 10 и 11 нужны отдельные прогоны.
В чистой тестовой системе используйте обычный профиль без Node.js и Construct.

1. Укажите версию Windows, браузер, сборку и SHA-256. Если сработала защита,
   остановитесь. Пользуйтесь [инструкцией для Desktop](DESKTOP.md).
2. Отключите интернет в тестовой машине. Установите программу через мастер.
   Проверьте ярлык, открытие браузера и запуск с занятым портом 4173.
3. Выполните три задания. Смените язык, вернитесь к предыдущему заданию,
   повторите упражнение, сделайте закладку и вымышленную заметку.
4. Перезапустите программу. Проверьте импорт образца и своих разрешённых
   файлов, реакцию на недостающий файл, экспорт, удаление и восстановление.
5. Проверьте сетевые обращения страницы и закрытие процессов. Испытайте
   оба переносных варианта в папке с пробелами и буквами кӀ. Удалите
   программу и проверьте, остались ли данные и посторонние файлы.
6. В [отзыве](FEEDBACK.md) разделите успешные, неудачные и пропущенные
   проверки. Исключите персональные данные, файлы и адрес локального сеанса.
