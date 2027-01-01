# EmpireAbat Core

EmpireAbat Core serves a small interactive lesson from an explicit list of files on the learner’s own computer.

[Русская версия](README.ru.md) · [Installation](docs/INSTALL.md) · [API](docs/API.md) · [Releases](https://github.com/ceniLuis1790/EmpireAbat-Core/releases)

## What it does

A teacher can prepare an HTML activity, copy it to a laptop and open it in a browser. A developer can run the included [Unicode lesson](examples/site/index.html) or select a different folder and list each file the browser may request. Core uses Node.js built-ins. The included lesson makes no external requests during play.

## The problem it solves

Opening an HTML file directly can prevent a browser from reading local JSON. Core gives the lesson a local HTTP address so its scripts, data, captions and media work together. Exact Unicode names preserve distinctions such as Cyrillic Ӏ and Latin I. Once the files and runtime are on the device, a self-contained lesson works without internet access.

Only use small, trusted lessons. Keep the folder unchanged while serving. Other programs on the computer can read listed files. Leave private notes and student information out of the lesson. [Security limits](SECURITY.md)

## Quick start

1. Install Node.js 24 (minimum 22). Download and extract a [source ZIP](https://github.com/ceniLuis1790/EmpireAbat-Core/releases), or use **Code → Download ZIP** on this branch.
2. Open a terminal in the folder containing `package.json` and run

   ```sh
   node examples/start.js
   ```

3. Open the complete `http://127.0.0.1:…/` address printed in the terminal on **this computer**. Select **Show answer**. Stop the server with **Ctrl+C**.

No package install or build is required. This command works with v0.1.0 too. The CLI below requires the 0.2.0 source. The [npm instructions](docs/INSTALL.md) distinguish a local package from a registry release.

## Who uses this and why it matters

The only confirmed use of the standalone server is the [example lesson maintained here](examples/start.js). The [first release](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.1.0) includes three activities. Learners can compare letters, reveal an answer and retry a quiz without a connection. [Browser tests](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/tests/browser.mjs) exercise these interactions. The [EmpireAbat textbook](https://github.com/ceniLuis1790/EmpireAbat/blob/b04aed703d1e5a5e5f409bfa37e96d321f524d68/abat-web/server.js) uses its own earlier server. The [evidence log](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/ADOPTION.md) records no verified independent deployments or learner counts. [ceniLuis1790](AUTHORS.md) maintains Core, reviews changes and decides what to release. If maintenance stops, changes in [Node.js or browsers](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/.github/workflows/checks.yml) could leave teachers without a tested way to run their lessons offline.

## Examples and integration

Start the [three activities](examples/site/lesson.js) on a fixed port, or serve a [lesson of your own](docs/LESSONS.md) after creating its three files. Run one command at a time from the source directory.

```sh
node bin/empireabat-core.js --port 4173
node bin/empireabat-core.js --root lesson --file index.html --file show.js --file ответ.json
```

The [integration guide](docs/INTEGRATION.md) shows how to embed the server in a Node application. The [static demo build](docs/INTEGRATION.md#static-demo) runs the activities in a browser. Static hosting provides no Core server or local file restrictions.

## Report a bug

Open [GitHub Issues](https://github.com/ceniLuis1790/EmpireAbat-Core/issues) with the Core and Node versions, operating system, browser, minimal steps using invented content, expected result and actual result. For suspected vulnerabilities use the private channel in [SECURITY.md](SECURITY.md). For usability feedback, use the [trial guide](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/FEEDBACK.md) and see [issue #3](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/3).

## Maintainer

[ceniLuis1790](AUTHORS.md) is the developer and primary maintainer. The [contribution process](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/CONTRIBUTING.md) covers bug review, testing and change review. The maintainer decides the [roadmap](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/ROADMAP.md) and approves [releases](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/RELEASE.md).

## License

[MIT](LICENSE) covers Core and its original examples. Keep the copyright and permission notice. Your own lessons retain their terms. Core grants no rights to the [Abat textbook](https://github.com/ceniLuis1790/EmpireAbat/blob/b04aed703d1e5a5e5f409bfa37e96d321f524d68/LICENSE), its artwork, recordings, private Construct projects, the engine or third-party components.

## Resources

- [Russian README](README.ru.md) · [Installation and upgrades](docs/INSTALL.md) · [API reference](docs/API.md)
- [Lesson guide](docs/LESSONS.md) · [Testing](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/TESTING.md) · [Architecture](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/ARCHITECTURE.md)
- [Issues](https://github.com/ceniLuis1790/EmpireAbat-Core/issues) · [Releases](https://github.com/ceniLuis1790/EmpireAbat-Core/releases) · [Contributing](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/CONTRIBUTING.md) · [Security](SECURITY.md)
