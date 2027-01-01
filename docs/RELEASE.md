# Release verification · Подготовка выпуска

## Build and inspect

Use a clean Linux checkout of the intended commit, Node 24 with npm,
GNU tar, gzip, Info-ZIP zip and unzip, and a UTF-8 locale. Run the
[development checks](TESTING.md) first. Then run

```sh
npm run check
npm run test:release
npm run release
(cd dist && sha256sum --check SHA256SUMS)
```

The [source inventory](../scripts/release-files.txt) is reviewed separately
from the exact [npm files](../tests/package.test.js). The source archives
carry documentation, CI, tests and tooling. npm includes the CLI, runtime,
examples, selected guides and notices. No user lessons, private reports,
credentials or browser binaries belong in either format.

The [builder](../scripts/release.mjs) stages approved text files with fixed
timestamps and modes, builds a sorted tar with fixed ownership, fixes ZIP
time and UTF-8 flags and runs npm pack offline without lifecycle scripts.
[Rebuild tests](../tests/release.test.js) extract both source formats,
compare every file, run the original server and new CLI and media tests,
then rebuild all three archives and compare bytes. Pin the toolchain for
comparisons. Different versions of npm or compression utilities may differ.

## Release gate

1. Review the diff, licensing and release list. Inspect Gitleaks results,
   the dependency audit and CodeQL. Confirm all required GitHub checks and
   resolved discussions for the current PR head. Preserve branch protection.
2. Get explicit owner permission before merging. Rebuild and verify from the
   actual reviewed main commit before proposing a tag. Do not tag an old PR
   head. Stop for unresolved security or packaging failures.
3. For an approved GitHub release use the version in package.json, the
   [bilingual notes](RELEASE-NOTES-0.3.0.md), the ZIP, TAR.GZ, npm tarball
   and SHA256SUMS. Upload only reviewed artifacts. Re-download each one
   and compare bytes. Automatic source archives have other names and hashes.
4. npm publication needs separate confirmation, a current name and ownership
   check, and the maintainer’s authenticated npm session with 2FA intact.
   Publish only the already verified tarball to the official registry.
   Verify the public version, integrity value, clean install, CLI and removal
   before changing the registry status in the README. Never share credentials.
5. A [static site](INTEGRATION.md#static-demo) needs separate approval.
   No publishing or deployment is triggered by the build.

Version [0.1.0](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.1.0) uses GitHub's automatic
source downloads. Compare the corresponding hash block in the release notes.
It has no attached SHA256SUMS. See [installation](INSTALL.md).

## По-русски

Собирайте из чистой копии конкретного коммита в Linux с Node.js 24,
npm, GNU tar, gzip, zip и unzip. Проверьте перечень исходников, более
узкий состав npm, лицензию, тесты, Gitleaks, npm audit и CodeQL.
Команды выше собирают ZIP, TAR.GZ, npm-пакет и SHA256SUMS. Извлечение
обоих исходных архивов и повторная сборка должны дать те же байты
в одинаковой среде.

Дождитесь обязательных проверок и разрешения обсуждений. Перед слиянием
нужно согласие владельца. После слияния повторите проверку на фактическом
коммите main. Не создавайте тег и релиз без подтверждения. Проверяйте
скачанные файлы, отличайте их от автоматических архивов GitHub.
Новая публикация в npm требует отдельного решения, проверки имени,
прав и действующей двухфакторной аутентификации. Не передавайте токены.
Для публикации сайта также требуется согласие. Сборка ничего не публикует.

## Desktop and registry status · Windows и npm

The public npm 0.2.0 archive is identical to its [release attachment](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.2.0).
Keep that tag, archive and published version intact. A staged package needs
the maintainer's 2FA approval before it becomes public. A placeholder is
insufficient. See [npm publishing guidance](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/).

Build Desktop in a separate clean folder with the [Windows build guide](BUILD-WINDOWS.md).
Compare hashes for the three builds, verify installation on supported
client systems, review the notices and document signature status. Get
specific release approval for Desktop. CI artifacts are transient test
files. A Desktop release and an npm package have independent decisions.

Для Windows применяйте [отдельную процедуру](BUILD-WINDOWS.md). Внешние
файлы EXE требуют собственной проверки, сверки контрольных сумм и решения
владельца. Опубликованные тег и файлы версии 0.2.0 сохраняются. Наличие
черновика npm не доказывает публикацию. Проверяйте версию в официальном
реестре, целостность архива и работу в чистом проекте после подтверждения
владельцем с двухфакторной аутентификацией.
