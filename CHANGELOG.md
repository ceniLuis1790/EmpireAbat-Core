# Changelog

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
