# EmpireAbat Core Desktop · Windows x64

[English](#english) · [Сборка / Build](BUILD-WINDOWS.md) · [Устройство / Architecture](ARCHITECTURE.md) · [Безопасность / Security](../SECURITY.md)

## По-русски

**0.1.0-preview.1** — предварительная версия для проверки. В ней три открытых
занятия Core. Полный учебник «Абат» и закрытые материалы в комплект не входят.
Публичный выпуск Desktop ещё не согласован. Для проверки используйте
согласованную с сопровождающим копию или [соберите из исходников](BUILD-WINDOWS.md).
Встроенный Node.js запускает локальную службу. Нужен уже установленный
современный браузер с JavaScript и доступом к адресам 127.0.0.1.
Для занятий интернет, аккаунт, Construct и установка Node.js не требуются.

### Установка и первый запуск

1. Сохраните файлы на локальный диск. Сверьте SHA-256 с полученным по
   доверенному каналу списком `SHA256SUMS`. В PowerShell из папки загрузки
   выполните `Get-FileHash -Algorithm SHA256 .\EmpireAbat-Core-Desktop-0.1.0-preview.1-win-x64-Setup.exe`.
   Сравните все 64 символа у точного имени файла. Регистр букв не важен.
2. Установщик и оболочки программы не имеют коммерческой цифровой подписи.
   Если Windows, SmartScreen или антивирус блокируют запуск, остановитесь.
   Не отключайте защиту. Контрольная сумма подтверждает совпадение байтов
   с образцом. Она не устанавливает личность издателя.
3. Откройте файл с окончанием `-Setup.exe` обычным двойным щелчком.
   Права администратора программа не запрашивает. Она устанавливается
   в `%LOCALAPPDATA%\Programs\EmpireAbat Core Desktop`. Если уже есть
   папка или ярлык, сначала проверьте, кому они принадлежат.
4. В меню **Пуск** откройте **EmpireAbat Core Desktop**. Дождитесь одной
   вкладки в браузере по умолчанию. Локальная ссылка даёт доступ к текущему
   сеансу. Не пересылайте её, не сохраняйте как браузерную закладку и
   не отправляйте снимки адресной строки.
5. Если интерфейс открылся по-английски, нажмите **RU**. В карточке
   **Похожие буквы** откройте ответ. Затем пройдите викторину **Код символа**.
   В **Алфавитах мира** сравните Ӏ (U+04C0), I (U+0049) и ع (U+0639).
   Кнопка **Вернуться** ведёт к предыдущему занятию.
6. Нажмите значок закладки. Сделайте обезличенную заметку длиной до
   1000 единиц UTF-16. **Повторить** сбрасывает текущий выбор,
   отметка о прохождении остаётся. Последний незавершённый урок
   предлагается на главной странице. Переключение языка сохраняет ответ.
7. Завершайте работу кнопкой **Сохранить и выйти**. Дождитесь подтверждения
   и закройте вкладку. Возобновляйте работу из меню «Пуск». Если закрыть
   вкладку крестиком, программа пытается передать последние изменения и
   даёт около четырёх секунд на перезагрузку. При аварийном завершении
   браузера последнее изменение может потеряться. Без сигналов от вкладки
   сервер завершится примерно через четыре минуты. Повторный запуск
   при открытом сеансе блокируется.

### Переносной вариант и запуск из исходников

| Вариант | Как открыть |
| --- | --- |
| `-Portable.exe` | Запустите с локального или съёмного диска. Оболочка распакует проверенный комплект во временную папку, дождётся выхода и удалит временные файлы при штатном завершении. |
| `-Portable.zip` | Распакуйте всю папку и откройте `EmpireAbat.exe`. Сохраняйте соседние файлы и папки на своих местах. |
| Дерево исходников Core 0.3.0 | Нужен Node.js 24. В корне выполните `node desktop/start.js` и откройте полностью показанную ссылку, включая часть после `#`. Не сохраняйте вывод в журнал. |

Приложение хранит данные в профиле Windows даже при запуске с флешки.
На другой компьютер их переносят через резервную копию. Два запуска
в одном профиле используют одну библиотеку. Создавайте отдельные учётные
записи Windows для разных людей. Вариант из исходников на Linux и macOS
использует `~/.local/share/EmpireAbat Core Desktop`.

### Свой урок

1. Откройте **Добавить урок → Скачать пример**. Выберите полученный
   `lesson.json` или [готовый образец](../desktop/example/lesson.json).
   Вкладка покажет название перед добавлением. Отмена оставит библиотеку
   без изменений. Урок появится в библиотеке после подтверждения.
2. Чтобы сделать собственный вариант, скопируйте образец в отдельную
   папку. Сохраните JSON как UTF-8. Измените идентификатор, текст,
   варианты ответа и объяснение. Схема и ограничения приведены ниже.
3. В поле `files` перечислите только материалы с проверенными правами.
   Пример с изображением, звуком и видео приведён в [схеме](#lesson-format).
   Распакуйте архив отдельно. Нажмите **Выбрать файлы** и с зажатой
   **Ctrl** выделите одновременно `lesson.json` и все перечисленные файлы.
   Не выбирайте всю папку, архив или файл с инструкцией.
4. Откройте добавленный урок сами. Звук и видео запускаются вручную.
   Проверьте читаемость, подписи и объяснение ответа.
   **Удалить этот урок** доступно внизу импортированного занятия.
   Перед удалением выгрузите копию, если хотите сохранить историю.

### Копии, обновление и удаление

В **Копии данных → Сохранить копию** сохраните JSON в личной папке вне
общих и синхронизируемых каталогов. Экспорт содержит тексты, ответы,
закладки, заметки и импортированные медиа в открытом виде. Встроенный
SHA-256 помогает заметить случайное повреждение. Открывайте только свои
доверенные копии. Не указывайте данные детей, телефоны или адреса.

Для восстановления откройте **Копии данных → Выбрать копию**, проверьте
число занятий и подтвердите замену. Восстановление заменяет всю библиотеку
и прогресс. Для отмены выберите `before-restore.json` из этой же папки.

В проводнике введите `%LOCALAPPDATA%\EmpireAbat Core Desktop`.
Включите показ расширений имён файлов.

| Файл | Назначение |
| --- | --- |
| `state.json` | Последнее сохранение. |
| `previous.json` | Предыдущее состояние перед очередной записью. |
| `before-restore.json` | Состояние перед последним восстановлением или удалением урока. Следующая такая операция заменит его. |
| `damaged-…json` | Повреждённая основная копия, отложенная при успешном восстановлении из резерва. |
| `session.lock` | Блокировка сеанса. Не меняйте её во время работы программы. |

Если основная копия повреждена, программа проверяет предыдущую и затем
резервную. При ошибке всех копий она прекращает запуск. Сначала закройте
программу, сохраните папку целиком в другом месте и проверьте, что процесс
завершился. Переименуйте папку данных, запустите программу заново и
импортируйте последнюю исправную копию. Не удаляйте старую папку до
проверки. При ошибке сохранения скопируйте несохранённый текст отдельно,
проверьте свободное место и права на папку.

Перед обновлением экспортируйте копию и выйдите из приложения. Удалите
прежнюю версию через **Параметры → Приложения → EmpireAbat Core Desktop →
Удалить**. Для переносного варианта закройте приложение и удалите только
сам файл или его распакованную папку. Установите новую проверенную сборку.
Если нужно вернуться к прежней, используйте её копию данных. Совместимость
будущих форматов заранее не гарантируется. Если вы окончательно прекращаете
работу, отдельно удалите ненужную папку данных и свои экспорты.

## Lesson format

A lesson is UTF-8 JSON with the exact fields in [lesson.json](../desktop/example/lesson.json).
It holds one multiple-choice exercise. Imported content keeps the author's
language when the learner switches the surrounding interface.

| Field / Поле | Rule / Правило |
| --- | --- |
| `format` | `empireabat-lesson/1` |
| `id` | Unique / Уникальный. `lesson-` + 1–40 lowercase ASCII letters, digits or hyphens, first character alphanumeric. |
| `title`, `text`, `question`, `explanation` | Required / Обязательно. Up to 100, 4000, 500, 1200 UTF-16 units respectively. |
| `options`, `correct` | 2–5 distinct answers of up to 240 units. Zero-based integer / Нумерация с нуля. |
| `files` | Empty array or up to one file per kind. Only exact NFC basenames. / Только точные имена без путей, до одного файла каждого вида. |
| `name`, `label` | Up to 120 and 320 units. Use concise alternatives or transcripts. / Добавьте описание или короткую расшифровку. |

Replace the empty `files` value with an array like this if you have all three files.

```json
[
  { "kind": "image", "name": "Буквы Ӏ.png", "label": "Слева Ӏ, справа I." },
  { "kind": "audio", "name": "Два щелчка.wav", "label": "Два коротких щелчка." },
  { "kind": "video", "name": "Сравнение.webm", "label": "По очереди выделены Ӏ и I. Видео без звука." }
]
```

The picker accepts a 64 KiB manifest and up to 10 imported lessons
with **12 MiB of media across the entire library**. Allowed media are
PNG, JPG, WebP, MP3, WAV, MP4 and WebM. Playback depends on browser codecs.
The JSON backup limit is 18 MiB. File names, media kinds, byte signatures,
sizes and fields are checked. These checks do not prove safety or rights.
A file header alone cannot guarantee successful decoding. Use trusted sources.

## English

Desktop 0.1.0-preview.1 is an **unsigned trial** with three original Core
activities. A public release has not been approved. The installer targets
Windows x64 and the current user. See [test coverage](TESTING.md) for what
has been verified. A Windows Server run does not establish support on
Windows 10 or 11.

1. Get the preview from the maintainer or [build it](BUILD-WINDOWS.md).
   In PowerShell, use `Get-FileHash -Algorithm SHA256 .\filename.exe` with
   the actual filename. Match the entire digest to a trusted checksum list.
   Stop if the hash differs or Windows blocks the app. Keep protections on.
2. Run `-Setup.exe` normally. Open **EmpireAbat Core Desktop** from Start.
   It installs in `%LOCALAPPDATA%\Programs\EmpireAbat Core Desktop`.
   Alternatively, run `-Portable.exe` from local storage or extract the
   whole `-Portable.zip` and open `EmpireAbat.exe`. The single-file edition
   waits for the session to finish before cleaning up its temporary files.
   For a source checkout, use Node.js 24 and run `node desktop/start.js`.
   Open the full printed session link in a browser and keep it private.
3. Use a current default browser with JavaScript and IPv4 loopback access.
   Desktop includes Node.js. Ordinary practice works offline without an
   account, Construct or a separate runtime installation. Use one tab.
   Select **EN** if needed, reveal the flashcard, retry the quiz and
   compare Ӏ, I and ع. Select the bookmark icon and type a short note.
   **Try again** clears the current answer while preserving completion.
   **Return** takes you to the preceding lesson.
4. **Add a lesson → Save sample** downloads a ready-to-import lesson.
   Select `lesson.json` and all explicitly listed files together. Confirm
   the title. Start media yourself. Read [Lesson format](#lesson-format)
   before making a copy with a new ID. Removing an imported lesson
   also removes its notes and history from the active library.
5. Choose **Save and exit** and wait for confirmation. Closing a tab
   attempts a final save with a four-second reload window. Lost heartbeats
   stop the service after about four minutes. An abrupt shutdown can lose
   the last edit. Keep a separate copy of unsaved text if a write fails.
6. **Backups → Download backup** exports the entire library, media and notes
   as unencrypted JSON. Store it privately outside cloud sync. Leave out
   personal information. **Choose backup** checks the data and asks before
   replacing everything. All editions share one library per OS account in
   `%LOCALAPPDATA%\EmpireAbat Core Desktop`. The portable files do not carry
   your library. Use export and restore when changing computers.
7. The current file is `state.json`. The app tries `previous.json` and then
   `before-restore.json` if needed. The latter is replaced before each
   restore or lesson removal. Choose it to undo the last such operation.
   If no copy is readable, close the app, preserve the full folder, rename
   it, relaunch and import a known-good export. Keep the original until verified.
8. Before upgrading, export and exit. Uninstall from **Settings → Apps** or
   remove the portable files. Check the replacement build and your library.
   An older build may need an older backup. The uninstaller preserves the
   data directory. Remove that directory and saved exports separately only
   if you are sure you no longer need them.

For a reproducible issue report, use invented examples. Never share a
session link, backup, personal information or private content. See the
[reporting policy](../SECURITY.md).
