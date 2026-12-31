# EmpireAbat Core

[По-русски](README.ru.md) · [Lesson guide](docs/LESSONS.md) · [API](docs/API.md) · [Security](SECURITY.md)

Open a small interactive lesson on the same computer that stores it. A teacher
can take a folder to a classroom with unreliable internet. A developer can use
local JSON and browser modules over HTTP while keeping notes and answer drafts
outside the list of served files.

## Try it

1. Install Node.js 24 and extract a [release](https://github.com/ceniLuis1790/EmpireAbat-Core/releases)
   or check out this repository. Open a terminal in its root directory.
2. Run `node examples/start.js`. No package install is needed.
3. Open the **printed** address in your browser. The port varies. Stop with Ctrl+C.

The three original [activities](examples/site/index.html) share one page.
Reveal the answer on a flashcard, retry a multiple-choice question and explore
Unicode characters from a local JSON file. Compare the Cyrillic palochka Ӏ
(U+04C0), used in Chechen, with Latin I (U+0049). These examples illustrate
the API. We have no verified independent deployments to report.

## Serve a lesson of your own

Create `lesson/index.html` in your copy of Core. Save this as `start.cjs` next
to `package.json`, then run `node start.cjs`.

```js
const { listenLesson } = require("./src/server.js");
const path = require("node:path");

listenLesson({
  root: path.join(__dirname, "lesson"),
  files: ["index.html"]
}).then(server => console.log("http://127.0.0.1:" + server.address().port + "/"));
```

Add each stylesheet, external script and data file to the list by its exact
relative name. See [the complete example](examples/start.js) and
[installation guide](docs/INSTALL.md). The server uses Node built-ins only.
The development dependency Playwright is for browser tests.

## Scope

- IPv4 loopback only. No account, telemetry, database, external fonts or cloud service.
- Small, trusted, read-only lessons. Files are read into memory. Other local
  processes can request listed files. Keep personal data and secrets elsewhere.
- Use an external JavaScript file. The default policy blocks inline scripts.
  See [architecture and trust boundaries](docs/ARCHITECTURE.md).
- This standalone MIT project grew from the local server in
  [EmpireAbat](https://github.com/ceniLuis1790/EmpireAbat). The textbook
  still uses Construct. This repository contains no textbook content, engine,
  fonts, recordings or Android package. Your own lessons retain their own terms.

## Develop

`npm test` runs the server suite without downloading packages. See
[Contributing](CONTRIBUTING.md) for Chromium, formatting, platform checks and
release verification. Report ordinary bugs through the issue template and
read [Security](SECURITY.md) before reporting anything sensitive.

[MIT](LICENSE) · [Authors](AUTHORS.md) · [Changes](CHANGELOG.md) · [Roadmap](ROADMAP.md)
