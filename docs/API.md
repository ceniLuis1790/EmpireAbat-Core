# API · 0.1.0

CommonJS exports are available through `require("./src/server.js")` from
the repository root. See the [complete launcher](../examples/start.js).
Version 0.1 is experimental. Review the changelog before upgrading.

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

## Files and requests

Use unencoded names with forward slashes. The preset extensions are
`.html .css .js .mjs .txt .json .png .jpg .jpeg .gif .webp .mp3 .ogg .wav
.webm .mp4 .woff .woff2`. WebM defaults to video. For audio-only WebM or a
different trusted format, specify the MIME type explicitly. Unknown extensions
without an explicit type, duplicate names, hidden components, dot segments,
backslashes, Windows device names and unsafe punctuation fail during setup.
Keep names distinct under case folding and Unicode normalization.

Use GET or HEAD against the printed origin. The root maps to index.html
only if listed. Query parameters are ignored. Path text is decoded once
as UTF-8. Use encodeURIComponent on each segment separately. No directory
indexing, range streaming, cookies, uploads or data persistence.

| Status | Meaning |
| --- | --- |
| 200 | Listed regular file. HEAD sends the same byte count and no body. |
| 400 | Malformed URL encoding or rejected path syntax. |
| 403 | Host does not identify this loopback origin. |
| 404 | Unknown, unreadable, missing or linked file. File read and resolver errors omit filesystem details. |
| 405 | Unsupported ordinary method. Allow lists GET and HEAD. |

The Node HTTP parser can also reject malformed requests before the handler.
