# EmpireAbat Core v0.2.0

## English

Run a small interactive lesson on one computer with Node.js 24. Extract
the reviewed source ZIP or TAR.GZ and run `node examples/start.js` in
its root. Open the printed address locally. Press Ctrl+C to stop.

- Choose a port, a trusted folder and exact files with the new CLI.
  Use `node bin/empireabat-core.js --help` for examples.
- Seek within small audio and video clips using single byte ranges.
- Compare Cyrillic, Latin and Arabic characters in a bilingual lesson.
  Retry invalid data and switch languages without resetting answers.
- Build a four-file static preview. Static hosting does not run Core.
- Install a reviewed npm tarball locally without contacting the registry.

The two documented server functions and the v0.1.0 launcher remain.
Direct source copies need both files in `src`. Manifest pairs must have
two values. Media clients can now receive 206 and 416. Core remains
loopback-only. Choose trusted read-only files, avoid personal information
and keep lessons small. No server-side assessment or accounts are included.

Check the SHA-256 list against the corresponding uploaded artifacts.
GitHub-generated source archives have separate bytes. A local tarball
does not confirm registry availability. See [installation and upgrade](INSTALL.md),
[testing](TESTING.md) and [security](../SECURITY.md).

## Русский

Для запуска урока на одном компьютере установите Node.js 24, распакуйте
проверенный ZIP или TAR.GZ с исходным кодом и выполните в корне
`node examples/start.js`. Откройте напечатанный адрес на этом устройстве.
Для остановки нажмите Ctrl+C.

- В CLI можно выбирать порт, папку и точные имена файлов. Справка
  открывается командой `node bin/empireabat-core.js --help`.
- Поддержан один диапазон байтов для перемотки коротких аудио и видео.
- В двуязычном примере можно сравнивать кириллицу, латиницу и арабскую
  письменность, повторять загрузку и менять язык с сохранением ответа.
- Для статического хостинга собираются четыре файла. Сервер Core там
  не запускается.
- Подготовленный npm-архив можно установить локально без обращения
  к реестру.

Обе функции сервера и команда запуска v0.1.0 сохранены. При переносе
исходного кода нужны оба файла из `src`. В паре манифеста должно быть
два значения. Медиафайлы могут возвращать 206 и 416. Используйте
доверенную папку без изменений, небольшие файлы без персональных данных.
Сервер доступен только на этом компьютере, аккаунтов и журнала оценок нет.

Сверяйте SHA-256 с соответствующими приложенными файлами. Автоматические
архивы GitHub могут иметь другие байты. Наличие локального пакета
не подтверждает публикацию в реестре. См. [установку](INSTALL.md),
[тесты](TESTING.md) и [ограничения](../SECURITY.md).
