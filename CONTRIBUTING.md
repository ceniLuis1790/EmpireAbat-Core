# Contribute · Участие

Start with a [bug report](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/new?template=bug.md),
a [feature proposal](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/new?template=feature.md) or
[feedback on a real trial](https://github.com/ceniLuis1790/EmpireAbat-Core/issues/3). Use an invented
lesson you can share under MIT. Follow the [code of conduct](CODE_OF_CONDUCT.md)
and [private reporting policy](SECURITY.md).

1. Branch from the current main. In a clean checkout run `npm test` before
   installing modules. Use Node.js 24 and [the test guide](docs/TESTING.md)
   for browser, dependency and platform checks.
2. Keep the change focused. Use two spaces, LF and UTF-8. Add a regression
   test, update English and Russian usage instructions and check the UI
   with a keyboard and touch when applicable.
3. Review each new tracked file. Add only approved paths to
   [the release inventory](scripts/release-files.txt) in sorted order.
   Keep the narrower npm file list and its [test](tests/package.test.js)
   aligned. Do not include private data, binaries or third-party lessons.
4. Run `npm run check` after staging paths. It checks the inventory, text,
   local document links, JSON, JS syntax and source notices. On Linux
   follow the [release checks](docs/RELEASE.md).
5. Describe scope, behavior, test results and limitations in a pull request.
   The maintainer triages issues, reviews changes and decides releases.
   Do not merge around failing checks or unresolved review discussions.

## По-русски

Сообщайте об ошибке на минимальном придуманном уроке. Сведения об
уязвимостях передавайте [приватно](SECURITY.md). Создайте ветку от main.
В чистой копии запустите `npm test`, затем [остальные проверки](docs/TESTING.md).
Добавьте тест, обновите обе версии документации. Проверьте происхождение
каждого нового файла, список исходного архива и отдельный набор npm.
После добавления нужных путей в индекс выполните `npm run check`.
Укажите в PR, что изменилось, что проверено и где остались ограничения.
Сопровождающий рассматривает ошибки, проверяет изменения и решает,
какие версии выпускать. Обходить защиту ветки нельзя.
