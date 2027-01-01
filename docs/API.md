# API · Core 0.2.0 and 0.3.0 preview

CommonJS exports are available through `require("./src/server.js")` from
the repository root. See the [complete launcher](../examples/start.js).
In a consumer project with the package installed, use
`require("empireabat-core")`. The API remains experimental. Review the changelog before upgrading.

## listenLesson(options)

Returns a promise for a listening Node HTTP server. The helper waits for
the listening event and rejects on startup errors such as a busy port.
Use `server.address().port` to discover the port and `server.close()` to stop.

| Option | Meaning |
| --- | --- |
| root | Required directory string. Relative paths resolve from the working directory. Use an absolute path for launchers. |
| files | Required array of names, array of pairs, or Map of exact relative paths to MIME strings. Copied on creation. |
| port | Integer 0–65535. Default 0 asks the OS for an available port. |
| host | Only `127.0.0.1` is accepted. It is the default. |
| scriptHashes | Optional array of trusted SHA-256 CSP hash sources, each starting with `sha256-` and followed by a padded Base64 digest. Default empty. |
| resolveType | Optional synchronous function taking the configured MIME string and file Buffer and returning a valid Content-Type value. Only use trusted code. |

## createStaticServer(options)

Creates a stopped HTTP server. Pass the same content options and specify the
port and optional host at listen time. The supported signature is
`server.listen(port = 0, host = "127.0.0.1", callback)`. The callback can
also be passed as the second argument. Socket paths, listen options objects
and wildcard addresses are excluded. Handle the server's error event.

```js
const { createStaticServer } = require("./src/server.js");
const server = createStaticServer({
  root: "./lesson",
  files: new Map([
    ["index.html", "text/html; charset=utf-8"],
    ["голос.webm", "audio/webm"]
  ])
});
server.on("error", err => console.error(err.message));
server.listen(0, () => console.log(server.address().port));
```

## createStaticHandler(options) · 0.3.0 preview

The new export returns an async Node `(req, res)` handler. It copies the
same manifest and applies the same path rules, host validation and response
headers as `createStaticServer`. It never binds a socket. Your application
must listen on **127.0.0.1** and keep other routes equally restricted.
The handler rejects sockets with non-loopback local or remote addresses.
Do not place it behind a proxy or mix it with an untrusted upload area.

The new boolean `localMediaBlobs` defaults to `false`. Set it to `true`
only for a trusted application that creates its own audio or video blob
URLs. This adds `blob:` solely to `media-src` in the CSP. Script permissions
remain unchanged. The option also applies to the two server helpers.
The published npm 0.2.0 offers the server helpers without this option or
the composable handler.

## Files and requests

Use unencoded names with forward slashes. The preset extensions are
`.html .css .js .mjs .txt .json .png .jpg .jpeg .gif .webp .mp3 .ogg .wav
.webm .mp4 .m4a .opus .ogv .vtt .woff .woff2`. WebM defaults to video. For audio-only WebM or a
different trusted format, specify the MIME type explicitly. Unknown extensions
without an explicit type, duplicate names, hidden components, dot segments,
backslashes, Windows device names and unsafe punctuation fail during setup.
Keep names distinct under case folding and Unicode normalization.

Use GET or HEAD against the printed origin. The root maps to index.html
only if listed. Query parameters are ignored. Path text is decoded once
as UTF-8. Use encodeURIComponent on each segment separately. No directory
indexing, cookies, uploads or data persistence.

| Status | Meaning |
| --- | --- |
| 200 | Listed regular file. HEAD sends the same byte count and no body. |
| 206 | One audio or video byte range, inclusive endpoints. |
| 400 | Malformed URL encoding or rejected path syntax. |
| 403 | Host does not identify this loopback origin. |
| 404 | Unknown, unreadable, missing or linked file. File read and resolver errors omit filesystem details. |
| 405 | Unsupported ordinary method. Allow lists GET and HEAD. |
| 416 | Unsatisfiable media range. `Content-Range` contains the file size. |

The Node HTTP parser can also reject malformed requests before the handler.

## Media

A GET for an audio or video response can request one byte range. For
example, `Range: bytes=0-9` returns the first ten bytes of a longer clip.
Open-ended and suffix requests are supported. A request past the end
returns 416. Multiple ranges, unsupported units, conditional ranges and
HEAD use the full response metadata. No stream transcoding is performed.
The entire file is still read into memory. Choose small, trusted clips.
Support for a media type does not guarantee a codec on every browser.

## CLI

`node bin/empireabat-core.js` starts the demo. Options are `--help` or
`-h`, `--version` or `-v`, `--port 0` through `--port 65535`, and
`--root DIR` with a separate `--file PATH` for each public resource,
including `--file index.html`. Pass paths containing spaces as one quoted
argument. The CLI preflights its list without discovering other files.
Ctrl+C requests shutdown. On systems with signal delivery, SIGINT and
SIGTERM stop new connections and allow up to two seconds for active ones.
The library leaves process signals to the application.

## По-русски

В кандидате 0.3.0 появился обработчик `createStaticHandler(options)`.
Он проверяет манифест и пути по тем же правилам, что и сервер, и требует
локальные адреса обоих концов соединения. Слушатель запускает вызывающее
приложение. Ограничьте его адресом `127.0.0.1` и отдельно защитите остальные
маршруты. Параметр `localMediaBlobs` по умолчанию выключен. Значение `true`
разрешает созданные приложением адреса `blob:` только для медиа.
В опубликованной версии 0.2.0 доступны два прежних серверных метода.

В исходном коде используйте `require("./src/server.js")`, после установки
пакета — `require("empireabat-core")`. Функция `listenLesson(options)`
возвращает обещание с запущенным сервером. Обязательны `root` (папка)
и `files` (массив имён, пар «имя, MIME» или Map). Относительный путь
считается от текущей рабочей папки. Порт по умолчанию равен 0, то есть
выбирается автоматически. Разрешён только адрес 127.0.0.1. Узнайте порт
через `server.address().port`, остановите сервер через `server.close()`.
Функция `createStaticServer(options)` возвращает незапущенный сервер.
Обработайте событие error и вызовите `server.listen(0, callback)`.

Имена задавайте без URL-кодирования, через прямую косую черту. Расширения
и варианты MIME приведены в таблице параметров и списке выше. Для аудио
и видео поддерживается один диапазон байтов. В памяти всё равно хранится
файл целиком. Коды 206 и 416 означают выдачу части файла и недоступный
диапазон соответственно. Функция `resolveType` и хеши `scriptHashes`
допустимы только из доверенного приложения.

В CLI передайте `--root` и отдельный `--file` для каждого файла, включая
`index.html`. Узнать версию можно через `--version`, справку — через
`--help`. Список копируется при запуске. Для изменения списка перезапустите
сервер. Для собственной папки см. [пример](LESSONS.md).
