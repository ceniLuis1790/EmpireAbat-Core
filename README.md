# EmpireAbat Core

Run a multilingual interactive lesson on one computer, even without an internet connection. Choose exactly which files the browser may read.

[Try the demo](https://ceniluis1790.github.io/EmpireAbat-Core/) · [npm 0.2.0](https://www.npmjs.com/package/empireabat-core) · [Русская версия](README.ru.md) · [Windows guide](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/DESKTOP.md) · [API](docs/API.md)

## What it does

A teacher can share a folder containing a short activity. A developer can run it on `127.0.0.1` with a small Node.js server and an explicit file list. Core has no required runtime dependencies outside Node.js. The [included example](examples/start.js) runs a flashcard, quiz and Unicode lab with English and Russian controls.

## The problem it solves

Opening an HTML file directly can prevent the browser from reading local JSON. Core gives the page, scripts, captions and media a shared local HTTP address. Exact Unicode names preserve distinctions such as Cyrillic Ӏ and Latin I. A self-contained lesson stays usable after the computer goes offline.

Use small, trusted, read-only folders. Other programs on the same computer can request listed files. Leave private information out of your lesson. Read the [security limits](SECURITY.md) before serving your own scripts.

## Educational mission

We want children growing up outside a Chechen-speaking community to keep learning their home language. A family may live far from the nearest tutor or have an unreliable connection. An independent teacher can share a small lesson that works on a family computer between meetings. Core supports any language a lesson author can write in Unicode.

## Quick start

**Online demo.** Open [the static lesson on GitHub Pages](https://ceniluis1790.github.io/EmpireAbat-Core/). Reveal the card, answer the quiz, change language and compare Ӏ with I. Pages hosts the browser files. The Core HTTP server runs only when you start it on a computer.

**From source.** Install Node.js 24 (minimum 22). Extract the [0.2.0 release](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.2.0) into a fresh folder. In the directory containing `package.json`, run

```sh
node examples/start.js
```

Open the printed address on **the same computer**. Stop with **Ctrl+C**. No package installation or build is needed for this route.

### npm installation

Create an empty folder called `core-lesson`. Open a terminal there with Node.js 24 and npm. The folder name is used by `npm init`. Parent paths and lesson names can contain Unicode. Run

```sh
npm init -y
npm install --ignore-scripts --save-exact empireabat-core@0.2.0
npx --no-install empireabat-core --port 4173
```

Open `http://127.0.0.1:4173/`. Use `--port 0` for an available port. See [installation, offline TGZ, updates and removal](docs/INSTALL.md). The published library is 0.2.0. The proposed 0.3.0 adds a composable request handler.

## Desktop application

[EmpireAbat Core Desktop](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/DESKTOP.md) is a separate **0.1.0-preview.1** for Windows x64. It provides three sample activities, local progress, notes, bookmarks, backup and import of small JSON exercises with approved media. The installer and portable builds include Node.js and use the default browser. Desktop is outside the npm package. Public release awaits approval.

Review the [build instructions](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/BUILD-WINDOWS.md) and [test coverage](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/TESTING.md). The wrappers are unsigned. The hosted checks ran on Windows Server 2025. Windows 10 and 11 still need client testing. From this source branch with Node.js 24, run `node desktop/start.js` and keep the printed session link private.

## Who uses this and why it matters

EmpireAbat Core is designed for private tutors, parents and developers building multilingual learning tools. Its first examples grew out of a practical concern. Families in the Chechen diaspora may have few opportunities to practise their home language between lessons. A tutor can prepare a short activity that a family can repeat offline. The maintainer reports sharing an earlier Construct edition of the Abat textbook with several tutors. Core is a separate project. Its public demo and Desktop preview show how the software works. Independent classroom use of Core has yet to be verified. The same approach can support other languages with limited digital resources.

## Integration examples

From the source folder, start the demo on a fixed port or run a [three-file lesson](docs/LESSONS.md) you have prepared. Run one command at a time.

```sh
node bin/empireabat-core.js --port 4173
node bin/empireabat-core.js --root lesson --file index.html --file show.js --file ответ.json
```

The [integration guide](docs/INTEGRATION.md) includes complete Node.js examples, a file access check and the [static build](docs/INTEGRATION.md#static-demo).

## Report a bug

Open [an issue](https://github.com/ceniLuis1790/EmpireAbat-Core/issues) with the version, platform, browser, steps using invented content, expected result and actual result. Omit session links, backups, personal information and children's data. Report suspected security issues [privately](SECURITY.md). For voluntary trial reports use [issue #3](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/3) and the [questionnaire](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/FEEDBACK.md).

## Maintainer

[ceniLuis1790](AUTHORS.md) is the developer and primary maintainer. See [contributing](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/CONTRIBUTING.md), the [roadmap](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/ROADMAP.md), [evidence of use](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/ADOPTION.md) and [release process](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/docs/RELEASE.md).

## License

[MIT](LICENSE) covers Core, the original code of Desktop and the original examples here. Keep the copyright and permission notice. The author retains rights to the Abat textbook and its original teaching materials. No rights are granted to private Construct projects, unrelated platforms, third-party fonts, recordings or imported lessons. [Desktop component notices](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/451a47b6bc5570ffe90097c649c635bd873beed8/desktop/windows/Components.txt) identify separate terms.
