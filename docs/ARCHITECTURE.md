# Architecture and trust boundaries

1. A launcher selects a trusted root and a list of relative file names.
   [The server](../src/server.js) copies that manifest and validates names
   and MIME headers. The lesson directory stays under the teacher's control.
2. The listener binds to IPv4 loopback. A request must have the expected Host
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
   location access are blocked by response policies.
5. The [example script](../examples/site/lesson.js) evaluates answers inside
   the browser and renders local data as text. It makes no progress reports.
   The server implements file delivery only. The application author controls
   every served script and must separately review custom behavior.

There is no build step or runtime package download. The browser test uses
Playwright as a development tool. The [release process](RELEASE.md) reads
only reviewed text files. Nothing in the runtime loads the textbook.
