// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

const path = require("node:path");
const { listenLesson } = require("../src/server.js");

const root = path.join(__dirname, "site");
const files = ["index.html", "lesson.css", "lesson.js", "Буквы-Ӏ.json"];

module.exports = { root, files };

if (require.main === module) {
  listenLesson({ root, files, port: 0 })
    .then(server => console.log(`http://127.0.0.1:${server.address().port}/`))
    .catch(error => {
      console.error(error.message);
      process.exitCode = 1;
    });
}
