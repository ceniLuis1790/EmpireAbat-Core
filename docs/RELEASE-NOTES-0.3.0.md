# Core 0.3.0 and Desktop 0.1.0-preview.1

**Draft for review · Черновик для проверки.** The current public library is
[0.2.0](https://www.npmjs.com/package/empireabat-core). These notes accompany
a candidate. No new release or registry upload is implied.

## English

Start with the [bilingual static demo](https://ceniluis1790.github.io/EmpireAbat-Core/).
Reveal a card, retry the quiz and compare Cyrillic Ӏ and Latin I. GitHub
Pages serves four browser files. To run the local Core service, install
Node.js 24 and run `node bin/empireabat-core.js --port 4173` from the
verified source archive. Open the printed address on that computer.
Use `--port 0` for an available port and Ctrl+C to stop.

- Core 0.3.0 adds `createStaticHandler` for applications that own the
  listener. The old helpers keep their defaults. The opt-in media setting
  permits local audio and video blob URLs. Both ends of the connection must
  be IPv4 loopback. npm still has no required runtime dependencies.
- Desktop 0.1.0-preview.1 includes a Windows x64 launcher and Node runtime
  with a per-user installer, single-file portable option and extracted ZIP.
  It adds three sample activities, previous lesson, retry, bookmarks, notes,
  restart, review before import, local backups and recovery.
- Imported exercises are declarative JSON with a small explicit media list.
  Use only trusted content you have permission to use. Backups are plain
  JSON containing notes and media. Use separate Windows profiles.
- The Desktop wrappers are unsigned. Stop on a security warning. Hosted
  Windows Server coverage does not verify Windows 10 or 11 support. No
  full textbook, private projects, online platform or cloud sync is included.

Check the SHA-256 entry for the exact archive or binary before opening it.
Test the local `empireabat-core-0.3.0.tgz` in a new project. Keep the prior
library and lockfile to roll back. Export Desktop data before removing
or replacing the application. Uninstall under Settings → Apps or remove
the portable files. Profile data is retained. Review the
[installation guide](INSTALL.md), [Desktop guide](DESKTOP.md),
[testing limits](TESTING.md) and [component terms](../desktop/windows/Components.txt).

## Русский

Начните с [двуязычного демо](https://ceniluis1790.github.io/EmpireAbat-Core/).
Откройте карточку, повторите викторину, сравните Ӏ и I. Страница на
GitHub Pages статическая. Для запуска сервера на компьютере установите
Node.js 24 и в распакованном архиве выполните
`node bin/empireabat-core.js --port 4173`. Откройте показанный адрес.
При занятом порте укажите `--port 0`. Для остановки нажмите Ctrl+C.

- В Core 0.3.0 появился обработчик `createStaticHandler` для интеграции
  со своим слушателем. Прежние методы сохраняют настройки по умолчанию.
  Адреса `blob:` для аудио и видео включаются отдельно. С обеих сторон
  проверяется локальный адрес IPv4. Обязательных npm-зависимостей нет.
- Desktop 0.1.0-preview.1 содержит встроенный Node.js и три занятия для
  Windows x64. Есть возврат к предыдущему уроку, повтор, закладки, заметки,
  сохранение, проверка перед импортом, экспорт и восстановление.
- Файлы уроков — JSON и перечисленные разрешённые медиа. Бумажные или
  электронные учебники, закрытые проекты и внешняя синхронизация не входят.
  Копии содержат незашифрованные данные. Для разных людей используйте
  отдельные профили Windows.
- Внешние EXE не подписаны. Если сработала защита, остановитесь. Проверка
  на Windows Server не подтверждает работу на Windows 10 и 11.

Сверьте SHA-256 конкретного файла. Локальный TGZ версии 0.3.0 проверьте
в отдельном проекте. Сохраните прежнюю рабочую версию и файл блокировки.
Перед обновлением Desktop экспортируйте данные и закройте приложение.
Установку удаляют через «Параметры → Приложения». Для переносного варианта
удаляют файл или распакованную папку. Учебные данные остаются в профиле.
См. [установку](INSTALL.md), [руководство Desktop](DESKTOP.md),
[проверки](TESTING.md) и [лицензии компонентов](../desktop/windows/Components.txt).
