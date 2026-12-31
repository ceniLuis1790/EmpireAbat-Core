# From one page to a small lesson

Start with content that you have permission to use. For a first project,
create the following files under a new `lesson` directory in the checkout.

**lesson/index.html**

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>A local card</title>
<h1>What is 4 + 3?</h1>
<button type="button">Show answer</button>
<p role="status"></p>
<script src="show.js"></script>
</html>
```

**lesson/ответ.json**

```json
{"answer":"7"}
```

**lesson/show.js**

```js
document.querySelector("button").onclick = async () => {
  const output = document.querySelector("[role=status]");
  try {
    const response = await fetch("./ответ.json");
    if (!response.ok) throw new Error("Missing card");
    output.textContent = (await response.json()).answer;
  } catch {
    output.textContent = "Check the local card file.";
  }
};
```

Save this launcher as **start.cjs** beside package.json.

```js
const path = require("node:path");
const { listenLesson } = require("./src/server.js");
listenLesson({
  root: path.join(__dirname, "lesson"),
  files: ["index.html", "show.js", "ответ.json"]
}).then(server => console.log("http://127.0.0.1:" + server.address().port));
```

Run `node start.cjs`. Select **Show answer**. The result should be 7.
Open /notes.txt in the same origin and confirm a 404. Restart the server
after changing the file list. Keep your lesson files outside commits to Core.

## Create more activities

- The [flashcard and quiz](../examples/site/index.html) use ordinary buttons
  and a live region for feedback. Test with Tab, Enter, Space and touch.
- The [character data](../examples/site/Буквы-Ӏ.json) contains individual
  code points. A written grapheme can contain multiple code points. Adapt
  the validator before using the example with combining sequences.
- Use UTF-8, mark language changes and test the intended device's fonts.
  Use textContent for strings. Keep scripts in listed local files.
- For an existing learning site, export a static activity you control, replace
  network dependencies with licensed local resources, then list each file.
  Run it separately on the learner's computer. The default CSP blocks framing.
  Server-side logins, remote APIs and class-wide grading are outside this model.

## Памятка

Создайте три файла урока по примеру выше. Рядом с package.json сохраните
start.cjs и выполните `node start.cjs`. По кнопке появится ответ 7.
В файле ответ.json можно изменить значение. Сохраните файл в UTF-8.
Для добавления картинок и озвучки перечислите их в files и убедитесь,
что у вас есть соответствующие права. Проверьте урок при отключённой сети.
