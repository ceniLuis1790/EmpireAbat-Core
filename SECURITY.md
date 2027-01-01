# Security policy · Безопасность

## Private reporting

To report a suspected vulnerability, use **Security → Report a vulnerability**
on [GitHub](https://github.com/ceniLuis1790/EmpireAbat-Core/security) if enabled. If the private form is
unavailable, ask [the maintainer](AUTHORS.md) for a private channel in
a neutral issue with **no technical details**. Never share sensitive
reproductions, logs, personal data or lesson materials in a public issue.

In private include the Core and Node versions, platform, impact and a
minimal reproduction with invented data. The maintainer reviews scope,
adds regression coverage and coordinates fixes and disclosure. Use a
reviewed release. Development branches are candidates. There is no
long-term support or response-time promise.

## Operating assumptions

- Use a trusted, read-only folder and trusted ancestors. Keep the tree
  unchanged throughout the session. File checks cannot prevent replacement
  by a concurrent writer. Do not mount shared upload folders or untrusted
  archives.
- Core serves an explicit list on IPv4 loopback. Any local program can
  request listed files. There is no authentication or TLS. Never proxy,
  tunnel or bind the service to a public interface. Do not put credentials,
  private notes, records or answers requiring secrecy in a lesson or URL.
- Review all scripts and content. CSP and literal rendering of lesson JSON
  reduce risk. Lesson JavaScript still executes. Avoid untrusted callbacks,
  arbitrary MIME types and dynamically generated script permissions.
  No inline script is allowed by default. Local styles can be inline.
- Use small files. Even HEAD and range requests read the entire file.
  A browser or OS can retain URLs. Serving the static preview elsewhere
  changes the security boundary and logging policy.
- Verify artifact origins and SHA-256 against the intended release.
  Runtime dependencies are limited to Node built-ins. Development tools
  are pinned in the lockfile. Use `npm ci --ignore-scripts` for development,
  review dependency changes and run [release checks](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/ed76e233d47f42b768cf0ef1012a6438c52a0f15/docs/RELEASE.md).
  CI uses read-only repository permissions and pinned actions. Scan
  results do not guarantee the absence of vulnerabilities.

## Desktop preview

The Desktop application adds a private state endpoint. Three static UI
files use the Core handler. Only an authenticated same-origin JSON POST
to `/session` may read or update state. A fresh random key is handed to
the browser in a URL fragment, cleared from the address bar and retained
in tab session storage for reload. Local processes, browser history and
extensions may still see the initial link. Never share links, console
output from the source launcher, profiles or backups. Use a trusted OS
account and a browser profile without untrusted extensions. Neither
loopback nor the key isolates hostile software running as the same user.

Use only reviewed installs and trusted small imports. Imported lesson
text is rendered literally. File selection, signature and size checks
reduce mistakes without authenticating authors, proving rights or securing
a vulnerable media decoder. Keep the browser and OS current. A backup
contains unencrypted notes, media and progress with a digest to detect
accidental changes. Anyone able to change the file can replace its digest.
Use separate OS profiles and keep backups outside shared or synced folders.
Revoke access by ending the session and closing the browser tab.

The Windows launcher passes a limited environment to the bundled Node
runtime. It starts no shell commands from lessons. Installer and portable
wrappers are unsigned. Stop on any security warning. Before distributing a
build review the pinned runtime and toolchain against current advisories.
A Core npm update does not patch Desktop. See the [Desktop guide](https://github.com/ceniLuis1790/EmpireAbat-Core/blob/e45982d0f98fbac83d98972b0f6d60ceec3cc21a/docs/DESKTOP.md).

## По-русски

О возможной уязвимости сообщите через **Security → Report a vulnerability**
в [GitHub](https://github.com/ceniLuis1790/EmpireAbat-Core/security), если форма доступна. Иначе попросите
сопровождающего о закрытом канале без технических подробностей. Версии,
платформу, последствия и пример на вымышленных данных передавайте только
приватно. Не публикуйте данные учеников, секреты и материалы уроков.

Работайте с доверенной папкой и её родительскими каталогами. Не допускайте
изменений во время работы. Проверка файлов не защищает от одновременной
подмены. Все программы на компьютере могут запрашивать перечисленные файлы.
Аутентификации и TLS нет. Не открывайте порт наружу и не используйте туннели.
Код урока выполняется в браузере. Проверяйте скрипты, типы файлов и права
на материалы. Даже при запросе фрагмента файл читается целиком. Сверяйте
источник и контрольные суммы. Ветки разработки предназначены для проверки.
Гарантий долгосрочной поддержки и срока ответа нет.

В приложении Desktop чтение и запись состояния защищены отдельным
ключом для каждого запуска и проверкой источника запроса. После открытия
ключ сохраняется на время вкладки для перезагрузки. Начальный адрес
могут видеть история, расширения и локальные процессы. Не передавайте
его третьим лицам. Для разных людей используйте отдельные профили ОС.
Резервные копии не зашифрованы. Сумма SHA-256 выявляет случайную порчу,
но её можно заменить вместе с файлом. Проверки формата и размера не
гарантируют безопасность кодеков или права на файлы. Устанавливайте
обновления браузера и Windows. Встроенный Node.js обновляется вместе с
Desktop. У внешних EXE нет цифровой подписи. Не отключайте защиту.
