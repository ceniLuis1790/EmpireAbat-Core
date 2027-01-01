# Integrate a lesson · Подключение урока

## Choose a boundary

| Need | Supported approach |
| --- | --- |
| A small lesson with local HTML, scripts, captions, audio and JSON | Prepare a trusted folder and an explicit file list. |
| A desktop app with a Node process | Await a loopback listener, open its exact address and close it on exit. |
| A public preview of the activities | Build the four static files. The host provides HTTP. |
| Accounts, grades, shared uploads, remote APIs or a public server | Keep those functions in a separate system. Core implements none of them. |

## From a prepared folder

Create the three files in the [lesson guide](LESSONS.md). Run from the
source directory, keeping the lesson out of Git.

```sh
node bin/empireabat-core.js --root lesson --file index.html --file show.js --file ответ.json --port 0
```

Open the printed address. Press **Show answer** to see 7. A request to
`/notes.txt` must return 404 even when that file exists. Stop the process
with Ctrl+C. For other languages list the exact UTF-8 filenames. Use
`lang="ar" dir="rtl"` for Arabic text and `lang="ce"` for Chechen text.
Avoid rewriting Latin I into Cyrillic Ӏ or vice versa.

## From an installed Node application

Use [npm 0.2.0 or a verified local archive](INSTALL.md#npm-artifact)
in a new project.
Keep the same `lesson` directory alongside this **start.cjs** file.

```js
const path = require("node:path");
const { listenLesson } = require("empireabat-core");

async function start() {
  const server = await listenLesson({
    root: path.join(__dirname, "lesson"),
    files: ["index.html", "show.js", "ответ.json"],
    port: 0
  });
  console.log("http://127.0.0.1:" + server.address().port + "/");
  const stop = () => server.close();
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
}

start().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
```

Run `node start.cjs`. In a desktop shell, open this origin in the browser
after startup and close the listener when the lesson window closes.
Review the [API](API.md) and [security model](../SECURITY.md) first.
Use separate folders and lists for separate lessons. Never let a user
supply an arbitrary directory or executable code through a URL.

## Compose a trusted application · 0.3.0 preview

The default choice for static content is `listenLesson`. For an application
that owns a request router, install the **local** 0.3.0 candidate and save
the following alternative next to the same folder as `compose.cjs`.

```js
const http = require("node:http");
const path = require("node:path");
const { createStaticHandler } = require("empireabat-core");
const content = createStaticHandler({
  root: path.join(__dirname, "lesson"),
  files: ["index.html", "show.js", "ответ.json"]
});
const app = http.createServer(content);
app.on("error", error => {
  console.error(error.message);
  process.exitCode = 1;
});
app.listen(0, "127.0.0.1", () => {
  console.log("http://127.0.0.1:" + app.address().port + "/");
});
process.once("SIGINT", () => app.close());
process.once("SIGTERM", () => app.close());
```

Run `node compose.cjs` and repeat the answer and 404 checks above.
The calling app owns the listener, shutdown, timeouts and any other routes.
Keep writable storage outside the lesson tree. For stateful interactions,
authenticate every request, restrict origins, constrain message sizes and
validate the whole schema. Never expose a filesystem path parameter.
The [Desktop example](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/desktop/server.js) composes three UI files
with a separate authenticated JSON endpoint and stores approved media as
data. It uses no third-party lesson JavaScript. Review the
[Desktop schema](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/docs/DESKTOP.md#lesson-format) for data-only imports.

## Static demo

Run `npm run build:demo` from the source directory. The output is exactly
`index.html`, `lesson.js`, `lesson.css` and `Буквы-Ӏ.json` in
`dist/pages/`. It requires an HTTP origin and supports a repository
subpath. The page labels itself as a static preview. No Core listener runs
in a visitor's browser. The hosting provider controls its headers and may
keep normal access logs.

Verify the static build locally with the [browser suite](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/docs/TESTING.md).
For a manual preview after building, use

```sh
node bin/empireabat-core.js --root dist/pages --file index.html --file lesson.js --file lesson.css --file Буквы-Ӏ.json
```

This last command uses Core as the local test host.
[The public preview](https://ceniluis1790.github.io/EmpireAbat-Core/) uses
GitHub Pages. Its separate `gh-pages` branch contains the four reviewed
files, a license and `.nojekyll`. Changes to the main branch or a PR do
not deploy this site. Never upload the checkout, archives, private lessons
or credentials to the site.

## Compatibility review for an existing learning site

Work on a copy owned by the application author. Select one static activity
with permission to redistribute every asset. Replace dependencies on
logins, third-party scripts and remote resources with local examples.
Use relative URLs and external JavaScript. Keep the online product unchanged.
Use a separate local browser window because framing is restricted. Verify
load, keyboard and touch, captions, right-to-left text, offline behavior
and lack of external requests. Record the version and limitations. A local
prototype is not evidence that the site uses Core.

## По-русски

Core подходит для автономного урока без учётных записей, удалённой базы
и отправки оценок. Подготовьте три файла из [руководства](LESSONS.md).
Первая команда выше задаёт папку и явный список. В браузере по напечатанному
адресу нажмите **Show answer**. Ожидается ответ 7, а путь `/notes.txt`
должен вернуть 404. При подключении к приложению Node.js установите
[версию npm 0.2.0 или проверенный TGZ](INSTALL.md), сохраните код примера в `start.cjs`
и выполните `node start.cjs`. При закрытии окна остановите сервер.

Для осмотра статической версии выполните `npm run build:demo` и команду
из раздела [Static demo](#static-demo). В папку `dist/pages` попадут
только четыре файла. На статическом хостинге работают сами задания.
HTTP-заголовки, доступ к файлам и журналы определяет хостинг.
[Демо GitHub Pages](https://ceniluis1790.github.io/EmpireAbat-Core/)
обновляется из отдельной ветки `gh-pages`. PR его не публикуют.

Если ваше приложение уже управляет HTTP-сервером, проверьте автономный
пример `compose.cjs` из раздела выше с локальным пакетом 0.3.0. Сохраните
привязку к `127.0.0.1`, ограничьте время запросов и защитите собственные
маршруты. Не храните заметки в папке урока. Для импорта без стороннего
кода подходит [формат Desktop](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/docs/DESKTOP.md#lesson-format).

Для оценки совместимости с учебным сайтом начните с одной самостоятельной
страницы на оригинальных данных в отдельной папке. Проверьте права на
каждый файл. Вынесите скрипты в файлы, используйте относительные адреса.
Сохраните различие Ӏ и I, для арабского текста задайте направление справа
налево. Проверьте работу без сети и отсутствие внешних запросов. Изменять
действующий сайт для такого эксперимента не требуется. Один прототип
не подтверждает внедрение.
