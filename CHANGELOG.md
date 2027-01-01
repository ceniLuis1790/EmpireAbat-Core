# Changelog

## Core 0.3.0 and Desktop 0.1.0-preview.1 · Unreleased / Готовятся

- Add a composable static handler and opt-in local media blob support.
  Preserve existing server helpers, exact file lists and loopback checks.
- Expand the bilingual static lesson, document the public 0.2.0 package
  and distinguish mission, trial feedback and adoption.
- Prepare an independent Windows Desktop preview with an embedded runtime,
  per-user installation, portable choices, reviewed JSON import, bookmarks,
  notes, local recovery and Windows CI. Keep Desktop out of the npm tarball.
- [Draft notes](docs/RELEASE-NOTES-0.3.0.md) · [Windows guide](docs/DESKTOP.md)

В Core добавлен обработчик запросов для интеграции с приложениями.
Обновлены демо и инструкции. Отдельно подготовлена автономная пробная
версия Desktop для Windows с заметками, закладками, импортом, резервными
копиями и проверкой установки. В npm входят только компоненты Core.

## 0.2.0 · 2027-01-01

- Add a loopback CLI, explicit lesson root and file options, port selection,
  file preflight and process shutdown handling.
- Support single audio and video ranges, captions and additional MIME types.
  Reject duplicate Host headers and malformed manifest tuples.
- Add bilingual interactions, an Arabic example, retry on invalid data,
  a static preview builder and multi-engine browser tests.
- Produce a reviewed npm tarball alongside reproducible source archives.
  Test offline installation and removal. The public [npm package](https://www.npmjs.com/package/empireabat-core) matches the GitHub TGZ.
- [Release notes](docs/RELEASE-NOTES-0.2.0.md) · [Upgrade guide](docs/INSTALL.md)

Добавлены локальная командная строка, диапазоны байтов для медиа,
субтитры, смена языка, пример арабской письменности и сборка для
статического хостинга. Проверяются формат списка, заголовок Host,
воспроизводимость, установка и удаление пакета. Версия 0.2.0 доступна в npm.
При переносе модуля копируйте оба файла из src.

## 0.1.0

Initial standalone version. The API is experimental.

- Serve a trusted lesson from a fixed file list on 127.0.0.1 using Node built-ins.
- Use Cyrillic and Unicode paths, inferred or explicit MIME types, GET and HEAD.
- Check requests, host names, filesystem links and response security policies.
- Try a flashcard, a multiple-choice exercise and a character explorer offline.
- Verify the source archives with SHA-256 and run the included tests.

Extract an archive, enter its root and run `node examples/start.js` with
Node.js 24. Open the printed address. No npm installation is required to run
the lesson. This version assumes a trusted, read-only directory and small
files. It provides no authentication or network hosting. See [installation](docs/INSTALL.md).

Первый самостоятельный выпуск включает локальный HTTP-сервер,
три упражнения, поддержку Юникода, проверку путей и документацию.
Публичные материалы релиза доступны в [GitHub](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.1.0).
