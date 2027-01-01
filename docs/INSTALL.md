# Install and upgrade · Установка и обновление

## Source download

Use a maintained Node.js version from 22 onward. We recommend Node.js 24.
Check `node --version` and use a browser on the same computer. After download,
no internet access, build step, package installation or sign-in is needed
for the bundled lesson.

1. Choose a [published version](https://github.com/ceniLuis1790/EmpireAbat-Core/releases).
   For the 0.3.0 candidate, use **Code → Download ZIP** from the PR branch.
   Treat a candidate as a test build. Check the version in `package.json`.
2. Extract into a fresh user-owned folder with a UTF-8 capable tool. Open
   a terminal in the folder containing `package.json`.
3. Run `node examples/start.js` and open the exact printed address in a
   browser on the same computer. The port varies. Stop with Ctrl+C.

From 0.2.0 onward you can also use the command line. Run one command at a time.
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

[empireabat-core@0.2.0](https://www.npmjs.com/package/empireabat-core) is
public. The official [registry tarball](https://registry.npmjs.org/empireabat-core/-/empireabat-core-0.2.0.tgz)
matches the uploaded TGZ on [GitHub](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.2.0).
Its SHA-256 is `88b28d7bfab3c0050ebb047455df968590a91bbefcd9d5aebc005314bafde584`.
Check the exact version, registry and integrity in your lockfile. Start
in an empty directory named `core-lesson` on a machine with npm and Node.js 24.
The default package name used by `npm init` must be valid in npm. Create
this subfolder inside any Unicode parent directory you already have.

```sh
npm init -y
npm install --ignore-scripts --save-exact empireabat-core@0.2.0
npx --no-install empireabat-core --version
npx --no-install empireabat-core --help
npx --no-install empireabat-core --port 4173
```

Open the fixed local address by typing `http://127.0.0.1:4173/` on the same computer. Stop with Ctrl+C.
Use `--port 0` for an available port. Starting the installed lesson also
works offline via `node node_modules/empireabat-core/bin/empireabat-core.js`.

For an offline install, download the matching TGZ and SHA256SUMS in
advance, verify the TGZ, create an empty local project and substitute

```sh
npm install --offline --ignore-scripts --no-audit --no-fund ./empireabat-core-0.2.0.tgz
```

Remove with `npm uninstall --offline --ignore-scripts --no-audit empireabat-core`.
Keep your lesson files outside `node_modules`. A system-wide install is
unnecessary. The separate [Desktop preview](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/docs/DESKTOP.md) has its own
installer, profile and removal steps.

## Testing 0.3.0 alongside 0.2.0

Keep your tested 0.2.0 project and lockfile. In a separate temporary
project use the local candidate `./empireabat-core-0.3.0.tgz` in the
offline command. Check that `--version` prints `0.3.0`. Verify your original
lessons before relying on the added handler API. To roll back, stop the
test process and return to the original project. Do not mix the Desktop
installer or downloaded assets into the library's npm directory.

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

1. Установите Node.js 24 с npm. Для исходников распакуйте в отдельную папку
   [архив v0.2.0](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.2.0).
   Для проверки исходников 0.3.0 используйте архив кандидата. Сверяйте
   именно приложенный файл со строкой того же имени в SHA256SUMS.
   Автоматические архивы GitHub имеют другие байты.
2. Выполните в каталоге с `package.json` команду `node examples/start.js`.
   Откройте показанный адрес на этом компьютере. Для порта 4173 используйте
   `node bin/empireabat-core.js --port 4173`. Остановите процесс через Ctrl+C.
3. Для установки из npm в новой папке `core-lesson` выполните пять команд раздела
   [npm artifact](#npm-artifact). Если `npm init` сообщает Invalid name,
   выберите для этой папки короткое имя из строчных латинских букв.
   Путь выше и имена уроков могут содержать кириллицу.
   Версия 0.2.0 опубликована. Её проверенный
   архив из реестра совпал с файлом TGZ релиза. Для автономной установки
   можно заранее получить этот TGZ и использовать команду с `--offline`.
4. Удаление выполняется командой
   `npm uninstall --offline --ignore-scripts --no-audit empireabat-core`.
   Храните уроки отдельно от `node_modules`. Тестируйте локальный архив
   версии 0.3.0 в отдельном проекте. Сохраните файл блокировки и рабочую
   копию 0.2.0 для возврата. Пакет 0.3.0 ещё не выпускался.
5. Инструкция по [автономному приложению Windows](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/docs/DESKTOP.md)
   описывает отдельные установку, хранение прогресса и удаление.

При обновлении с 0.1.0 сохраните прежнюю папку. Для прямого копирования
модуля теперь нужны оба файла из `src` и уведомление MIT. Команда запуска
и функции API сохранены. Пара в списке файлов должна иметь ровно два
значения. Запрос части медиафайла может вернуть 206 или 416. Для отката
остановите новый процесс и запустите прежнюю копию.

При ошибке 403 проверьте адрес, при 404 — список, регистр, написание имён
и отсутствие ссылок в файловой системе. Код U+04C0 в имени `Буквы-Ӏ.json`
отличается от латинской I. Не отключайте защиту браузера.
