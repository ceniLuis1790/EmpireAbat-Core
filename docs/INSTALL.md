# Install and upgrade · Установка и обновление

## Source download

Use a maintained Node.js version from 22 onward. We recommend Node.js 24.
Check `node --version` and use a browser on the same computer. After download,
no internet access, build step, package installation or sign-in is needed
for the bundled lesson.

1. Choose a [published version](https://github.com/ceniLuis1790/EmpireAbat-Core/releases).
   For the 0.2.0 candidate, use **Code → Download ZIP** from the PR branch.
   Treat a candidate as a test build. Check the version in `package.json`.
2. Extract into a fresh user-owned folder with a UTF-8 capable tool. Open
   a terminal in the folder containing `package.json`.
3. Run `node examples/start.js` and open the exact printed address in a
   browser on the same computer. The port varies. Stop with Ctrl+C.

For 0.2.0 you can also use the command line. Run one command at a time.
The last command serves the included activities on port 4173.

```sh
node bin/empireabat-core.js --version
node bin/empireabat-core.js --help
node bin/empireabat-core.js --port 4173
```

If port 4173 is busy, leave the existing process alone and use `--port 0`.
Use the [lesson guide](LESSONS.md) for a new folder. Core binds only to
127.0.0.1. A phone cannot open the lesson running on a separate computer.

## npm artifact

**Registry publication is unconfirmed.** A repository name, a registry
lookup and a packaged file do not establish ownership of an npm name.
The tested installation uses the local archive. Put the reviewed
`empireabat-core-0.2.0.tgz` into an empty project containing a
`package.json` with `{"name":"lesson-demo","private":true}`. Check its
SHA-256 against the matching release manifest. From that folder run

```sh
npm install --offline --ignore-scripts ./empireabat-core-0.2.0.tgz
npx --no-install empireabat-core --version
npx --no-install empireabat-core --port 0
```

After stopping the server, remove the package with
`npm uninstall --offline --ignore-scripts empireabat-core`. Keep your
lessons outside `node_modules`.

**Conditional registry instructions.** Only after the maintainer links
the npm release and its integrity value from a verified GitHub release,
use the exact dependency `empireabat-core@0.2.0` instead of the local
archive, omit `--offline` on first install, and keep `--ignore-scripts`.
Check the source, version and integrity in the project lockfile before
running it. The public registry route has not been tested or announced.

## From 0.1.0

- Keep the original folder and your lessons. Extract 0.2.0 alongside it.
  Reuse the same launcher or [API](API.md). If you copied the server,
  copy both `src/server.js` and `src/files.js` together with the MIT notice.
- Review your file list. A MIME pair must contain exactly two values.
  Check media requests if your application inspects status codes. A single
  byte range can now return 206 or 416. Full requests still return 200.
- Try your pages and audio, then retire the previous runtime when satisfied.
  To roll back, stop the new process and use the original folder. There is
  no database migration. Do not copy old lesson data into a public checkout.

### Verify the earlier ZIP

The commands below are for the automatic **Source code (zip)** download
of [v0.1.0](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.1.0). Use the
**Source code** hash block, since the commit links in the release notes
have different hashes. No SHA256SUMS file was attached to v0.1.0. If the browser
renamed the download, substitute its actual name. On Windows, use PowerShell.

```powershell
Get-FileHash -Algorithm SHA256 .\EmpireAbat-Core-0.1.0.zip
```

On Linux use `sha256sum EmpireAbat-Core-0.1.0.zip`. On macOS use
`shasum -a 256 EmpireAbat-Core-0.1.0.zip`. A digest checks integrity. Obtain
the reference from the maintainer's release page. Locally rebuilt packages
have a different layout and produce a separate SHA256SUMS in dist/. Never
use a local build digest to verify a GitHub-generated file.

## Troubleshooting

If the page is unavailable, check the exact address and running terminal.
A 403 can mean you changed the host name. For a 404, check the name, case,
file list, permissions and filesystem links. For missing exercises, load
the page over HTTP, check that JavaScript is enabled and compare the
filenames, including Ӏ in `Буквы-Ӏ.json`. Keep browser security enabled.
See [security](../SECURITY.md) for trust requirements.

## По-русски

1. Установите Node.js 24 (минимум 22). Проверьте `node --version`.
   Скачайте [релиз](https://github.com/ceniLuis1790/EmpireAbat-Core/releases) или исходный код
   ветки через **Code → Download ZIP**. Сборка из PR предназначена для
   проверки. Версия указана в `package.json`.
2. Распакуйте архив в новую папку с сохранением имён UTF-8. В каталоге
   с `package.json` выполните `node examples/start.js`.
3. Откройте полный напечатанный адрес на этом компьютере. Остановка —
   Ctrl+C. Для 0.2.0 можно выбрать порт командой
   `node bin/empireabat-core.js --port 4173` или указать `--port 0`,
   чтобы система выбрала свободный порт.

Для npm используйте проверенный локальный архив и команды из раздела
[npm artifact](#npm-artifact). Публикация в реестре не подтверждена.
Не устанавливайте одноимённый пакет без ссылки и контрольной суммы
от сопровождающего. Уроки храните отдельно от `node_modules`.

При обновлении с 0.1.0 сохраните прежнюю папку. Для прямого копирования
модуля теперь нужны оба файла из `src` и уведомление MIT. Команда запуска
и функции API сохранены. Пара в списке файлов должна иметь ровно два
значения. Запрос части медиафайла может вернуть 206 или 416. Для отката
остановите новый процесс и запустите прежнюю копию.

При ошибке 403 проверьте адрес, при 404 — список, регистр, написание имён
и отсутствие ссылок в файловой системе. Код U+04C0 в имени `Буквы-Ӏ.json`
отличается от латинской I. Не отключайте защиту браузера.
