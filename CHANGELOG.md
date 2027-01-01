# Changelog

## 0.2.0 · Unreleased / Готовится к выпуску

- Add a loopback CLI, explicit lesson root and file options, port selection,
  file preflight and process shutdown handling.
- Support single audio and video ranges, captions and additional MIME types.
  Reject duplicate Host headers and malformed manifest tuples.
- Add bilingual interactions, an Arabic example, retry on invalid data,
  a static preview builder and multi-engine browser tests.
- Produce a reviewed npm tarball alongside reproducible source archives.
  Test offline installation and removal. No registry release is implied.
- [Release notes](docs/RELEASE-NOTES-0.2.0.md) · [Upgrade guide](docs/INSTALL.md)

Добавлены локальная командная строка, диапазоны байтов для медиа,
субтитры, смена языка, пример арабской письменности и сборка для
статического хостинга. Проверяются формат списка, заголовок Host,
воспроизводимость, установка и удаление локального npm-пакета.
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
