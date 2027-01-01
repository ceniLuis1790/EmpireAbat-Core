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

Install the [local npm archive](INSTALL.md#npm-artifact) in a new project.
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

## Static demo

Run `npm run build:demo` from the source directory. The output is exactly
`index.html`, `lesson.js`, `lesson.css` and `Буквы-Ӏ.json` in
`dist/pages/`. It requires an HTTP origin and supports a repository
subpath. The page labels itself as a static preview. No Core listener runs
in a visitor's browser. The hosting provider controls its headers and may
keep normal access logs.

Verify the static build locally with the [browser suite](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/TESTING.md).
For a manual preview after building, use

```sh
node bin/empireabat-core.js --root dist/pages --file index.html --file lesson.js --file lesson.css --file Буквы-Ӏ.json
```

This last command uses Core as the local test host. The same four files
can be served by an ordinary static host. Publishing is a separate owner
decision. For GitHub Pages use only the reviewed contents of `dist/pages`
as the deployment artifact. Never upload the checkout, other archives,
private lessons or credentials. No deployment job runs in this project.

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
[локальный пакет](INSTALL.md), сохраните код примера в `start.cjs`
и выполните `node start.cjs`. При закрытии окна остановите сервер.

Для осмотра статической версии выполните `npm run build:demo` и команду
из раздела [Static demo](#static-demo). В папку `dist/pages` попадут
только четыре файла. На статическом хостинге работают сами задания.
HTTP-заголовки, доступ к файлам и журналы определяет хостинг. Публикация
на GitHub Pages требует решения владельца и отдельного развёртывания.

Для оценки совместимости с учебным сайтом начните с одной самостоятельной
страницы на оригинальных данных в отдельной папке. Проверьте права на
каждый файл. Вынесите скрипты в файлы, используйте относительные адреса.
Сохраните различие Ӏ и I, для арабского текста задайте направление справа
налево. Проверьте работу без сети и отсутствие внешних запросов. Изменять
действующий сайт для такого эксперимента не требуется. Один прототип
не подтверждает внедрение.
