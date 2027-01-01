# Architecture and trust boundaries

1. A launcher selects a trusted root and a list of relative file names.
   [The server](../src/server.js) copies that manifest and uses the [file policy](../src/files.js)
   to validate names and MIME headers. The lesson directory stays under the teacher's control.
2. The listener binds to IPv4 loopback. A request must have one expected Host
   and method. The handler removes the query, checks separators, decodes once
   and looks up the resulting exact name. Only a hit reaches the filesystem.
3. The handler checks the root itself and each component with lstat. It
   rejects symbolic links, non-regular files and files with multiple hard
   links. Ancestors above the chosen root are trusted. The lesson tree must
   stay unchanged while serving. These checks do not isolate concurrent writers.
4. The response includes a byte length, no-store, same-origin isolation,
   MIME sniffing protection and a restrictive CSP. Inline styles remain
   available for simple lessons from RC1. Scripts default to local files.
   Data images are allowed. Third-party frames, forms, device capture and
   location access are blocked by response policies. A single range for
   media can select part of the buffer. This still reads the complete file.
5. The [example script](../examples/site/lesson.js) evaluates answers inside
   the browser and renders local data as text. It makes no progress reports.
   The server implements file delivery only. The application author controls
   every served script and must separately review custom behavior.

There is no build step or runtime package download. The browser test uses
Playwright as a development tool. The [release process](RELEASE.md) reads
only reviewed text files. Nothing in the runtime loads the textbook.

The [CLI](../bin/empireabat-core.js) preflights custom files, starts the
same listener and handles process signals. The [static builder](../scripts/demo.mjs)
copies only the reviewed browser files to a separate directory and marks
the preview. That directory has no Node process or enforced Core headers.

## Desktop boundary

```text
EmpireAbat.exe → bundled node.exe → 127.0.0.1 on an available port
        ↓                                 ↑
default browser → three UI files and POST /session
                           ↓
              one local Windows profile
```

[Desktop](DESKTOP.md) uses Core's manifest and response policy for its
HTML, CSS and JavaScript. The listener exposes only the loopback interface.
The launcher reads a private line from the child, validates the exact host,
port and session fragment, and passes the link to the default browser. A
Windows job object ties the child lifetime to the launcher. No external
URL, path or executable is supplied by lesson content.

The browser removes the fragment, keeps the key in tab session storage
and attaches it to same-origin JSON requests. The server validates Host,
Origin, media type, tab ID, size and session key. Only the newest tab may
update state. A sequence number orders saves. A library generation rejects
old writes after restoration. Preview and commit both validate imports,
and the revision must still match. Imported media is returned only to an
authenticated tab for a specific declared lesson and kind. It is never a
static path.

The [profile store](../desktop/storage.js) keeps one writer lock and uses
a temporary file, file sync and rename. It retains a prior state and a
separate undo point for restoration or removal. Local files and JSON
exports are unencrypted. Each save can rewrite the small library, including
media, so keep clips short. This limits the cost of the deliberately simple
storage model. Large courses, shared grading and multi-device sync would
require separate designs and explicit approval. They are outside this build.

## По-русски

Сервер копирует явный список файлов и проверяет имена и MIME-типы.
Для каждого запроса проверяются Host, метод и путь после одного
декодирования. Только разрешённое имя передаётся файловой системе.
Ссылки, каталоги вместо файлов и несколько жёстких ссылок отвергаются.
Доверяйте только неизменяемой папке и её родительским каталогам.
Ответ получает заголовки изоляции и запрет кеширования. Для медиа можно
запросить один диапазон байтов. В памяти находится весь файл.
В заданиях данные JSON отображаются как текст. Статическая сборка
содержит только файлы браузера и не применяет серверные заголовки Core.

В [Desktop](DESKTOP.md) оболочка запускает встроенный Node.js и открывает
браузер по проверенному адресу. Сервер отдаёт три файла интерфейса. Запросы
к состоянию проверяют ключ текущего запуска, адрес источника, вкладку и
размер. Работать можно с одной активной вкладкой. Порядок записей и версия
библиотеки защищают восстановленные данные от запоздавшего сохранения.
Уроки проверяются до подтверждения и при записи. Файлы медиа передаются
только для указанного урока без прямого пути в файловой системе.

Изменения записываются через временный файл. Сохраняются предыдущая запись
и отдельная копия до удаления или восстановления. Файлы не зашифрованы.
При каждой записи библиотека с медиа может переписываться целиком, поэтому
объём ограничен. Облачной синхронизации нет. Любая будущая синхронизация
потребует отдельного проекта и разрешения владельца.
