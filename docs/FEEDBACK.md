# Try a lesson and share feedback · Пробное занятие

[Leave a comment on issue #3](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/3) if you actually
tried Core. Negative results and partial attempts are useful. A public
comment is optional. No sign-ups, ratings, screenshots or statistics
are required. Never share names of learners, personal data, private files,
tokens, full local paths or content you do not own. Follow the
[private channel](../SECURITY.md) for suspected security issues.

## First trial

1. Note the release tag or exact commit. Use a fresh folder and
   [the installation guide](INSTALL.md). Start with `node examples/start.js`.
2. Open the printed address on that computer. Reveal a flashcard, retry
   the quiz and compare Cyrillic Ӏ with Latin I. In 0.2.0, switch language
   and check that your choice stays selected. Try the keyboard alone.
3. For an offline test, use a computer that is already disconnected
   from the internet after setup. Run the same task locally. Record any
   step that required a connection or was confusing. Stop with Ctrl+C.
4. Developers can add an invented [three-file lesson](LESSONS.md).
   Confirm the answer 7 and check that unlisted notes stay unavailable.
   Compare the [npm example](INTEGRATION.md) if you used the local package.

## Educator questionnaire

- Which version, computer, browser and language did you use?
- Which task did you try? Where, if anywhere, did you need help?
- Did the page remain usable offline, with a keyboard or a small screen?
- Was the feedback understandable? What one change would make the lesson easier to use?
- Was this a personal trial or repeated classroom use? Do not identify learners.

## Developer questionnaire

- Which version or commit, operating system, Node version and browser did you use?
- Did you choose the source, CLI, local npm tarball, embedded API or static preview?
- Could you list all necessary files? Were Unicode names, MIME types and media usable?
- Did the sample run offline? What failed or took the most time?
- Is there a minimal, redistributable example? Is a public link permitted?

Use a [bug report](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/new?template=bug.md) for a
repeatable failure, a [feature proposal](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/new?template=feature.md)
for a specific need, or an [adoption report](../.github/ISSUE_TEMPLATE/adoption.md)
only for an actual deployment. A test remains feedback. The maintainer
will request permission before citing any real deployment.

## Первая проверка

[Оставьте отзыв в обсуждении № 3](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/3), если вы действительно
запустили программу. Можно сообщить и о неудачной попытке. Не публикуйте
данные детей, личные сведения, закрытые файлы, полные пути, ключи и чужие
материалы. Об уязвимости сообщайте [приватно](../SECURITY.md).

Запишите версию или коммит. Распакуйте копию в отдельную папку, запустите
`node examples/start.js`. Откройте напечатанный адрес, покажите ответ,
исправьте ошибку в викторине, сравните Ӏ и I. В 0.2.0 смените язык и
проверьте, сохранился ли выбор. Попробуйте управлять только клавиатурой.
По возможности повторите опыт на компьютере без подключения к интернету.
Для остановки нажмите Ctrl+C.

### Вопросы преподавателю

- Какую версию, систему, браузер и язык вы выбрали?
- Какое задание попробовали? Потребовалась ли помощь и на каком шаге?
- Что получилось без интернета, на маленьком экране или с клавиатурой?
- Понятна ли обратная связь? Что стоило бы улучшить в первую очередь?
- Это разовая проба или регулярное применение на занятиях? Без данных учеников.

### Вопросы разработчику

- Укажите версию или коммит, ОС, Node.js и браузер.
- Как вы запускали урок — из исходного кода, через CLI, локальный пакет,
  API или статическую копию?
- Получилось ли подключить [свой пример](LESSONS.md)? Корректны ли
  имена файлов, типы медиа и воспроизведение?
- Работал ли урок без интернета? На каком этапе были сложности?
- Есть ли минимальный пример, на который разрешено дать публичную ссылку?

Для повторяемой ошибки используйте [шаблон](../.github/ISSUE_TEMPLATE/bug.md).
Для предложения есть [отдельный шаблон](../.github/ISSUE_TEMPLATE/feature.md).
О реальном внедрении сообщайте отдельно и только с разрешения проекта.
