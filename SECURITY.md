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
