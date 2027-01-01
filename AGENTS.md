# Maintaining EmpireAbat Core

- Keep runtime code on Node built-ins and IPv4 loopback. Preserve explicit
  file selection, exact Unicode names, security headers and offline examples.
- Use only original or appropriately licensed contributions. Preserve MIT.
  Never import a textbook, editor project, private report, student record,
  secret or third-party binary into this repository or release archives.
- Add a focused regression test for behavior changes. Run npm test without
  installed dependencies, then follow CONTRIBUTING.md for browser checks. Run the server, CLI and media tests on the supported
  Node versions. Check both local and static lesson modes. Never deploy from
  a pull request or publish a package as part of testing.
- Review each new tracked path and maintain scripts/release-files.txt.
  Keep the explicit npm list smaller than the source inventory.
  Run npm run check and the Linux tests in docs/RELEASE.md before release.
- Keep English and Russian usage instructions consistent. State what was
  actually tested. Never treat demos, CI runs or maintainer activity as
  evidence of independent adoption.

## Для сопровождающих

Сохраняйте запуск на 127.0.0.1, точные имена и явный список файлов.
Не переносите учебники, закрытые отчёты, данные учащихся и ключи.
При изменении поведения добавляйте тесты. Проверяйте инструкции на обоих
языках, состав пакета и архивов. Не публикуйте релизы и не запускайте
развёртывание без решения владельца. Отделяйте тестовые прогоны, работу
автора и автоматизацию от независимого использования.
