# Building Desktop · Сборка для Windows x64

## Scope and trust

Core 0.3.0 adds an opt-in static request handler while preserving the
server and CLI. Desktop **0.1.0-preview.1** has its own version. Its
installer, runtime upgrades, local storage format and operating system
testing can change independently of the library. There is no Desktop
payload in `npm pack`. The two version numbers describe candidates.

A small native launcher starts the exact bundled Node.js executable, without
a command interpreter. It keeps the server in a Windows job object and opens
one validated loopback address in the user's default browser. A separate
browser engine would duplicate an existing Windows component and require its
own update cycle. This design requires a suitable local browser and media
codecs. The browser may have its own history, extensions and network settings.
Keep the OS, browser and included Node runtime updated.

The current Windows output is **unsigned** apart from upstream components
with their own signatures. The Node publisher and the installer publisher
are different trust decisions. Stop if your protection software blocks a
file. Never treat a matching checksum as proof of the publisher's identity.

## Reproduce from a reviewed commit

Use a fresh checkout on Linux x86-64, Python 3.11 or newer, `curl`, GNU
userland, `dpkg-deb` and the standard C and GCC runtime libraries.
Use the system programs `/usr/bin/curl` and `/usr/bin/dpkg-deb`.
The tested build hosts use Debian 13 or Ubuntu 24.04. Allow about 2 GiB
of temporary space. Use regular local paths without symlinks or colons. No root
installation, global npm packages or Windows SDK is required.

```sh
python3 -I desktop/windows/build.py --cache "$HOME/desktop-inputs" --output "$HOME/desktop-first"
python3 -I desktop/windows/build.py --offline --cache "$HOME/desktop-inputs" --output "$HOME/desktop-second"
diff -u "$HOME/desktop-first/SHA256SUMS" "$HOME/desktop-second/SHA256SUMS"
(cd "$HOME/desktop-second" && sha256sum --check SHA256SUMS)
```

Choose new or empty output folders. The first call downloads the exact
[Debian package list](../desktop/windows/toolchain.json) and the official
[Node.js archive](https://nodejs.org/dist/v24.24.0/node-v24.24.0-win-x64.zip).
Each SHA-256 is checked before extraction. No Debian package install scripts
are run. With a populated cache the second call needs no network. Stop on
any mismatch. Retain the cache privately if exact rebuilds are required.
If a mirror removes a file, use a verified copy with the same digest or
review a toolchain update. Do not silently relax the checks.

The script checks the exact Node binary and its license separately,
compiles the [launcher](../desktop/windows/launcher.c) with MinGW-w64 and
GCC 14.2, checks PE protections and system library imports, and creates a
native x64 [NSIS 3.11 setup](../desktop/windows/setup.nsi). It includes
only the reviewed payload list plus notices, a local package boundary
and a checksum file. 7-Zip extracts each executable for a byte comparison.
The ZIP contains the same application tree, UTF-8 filenames and fixed
timestamps. The two EXEs have different wrappers. Host compression and
library versions can affect output. Compare the hashes before claiming
that builds on different hosts are identical.

| File ending | Use |
| --- | --- |
| `-Setup.exe` | Per-user installation, Start shortcut and uninstall entry under HKCU. |
| `-Portable.exe` | Extract to a temporary directory, wait for the user session and clean up on normal exit. |
| `-Portable.zip` | Extract once and run the enclosed `EmpireAbat.exe`. |
| `SHA256SUMS` | Digests of the three outer files. The inner `FILES.sha256` covers the staged files, excluding itself. |

### Component review

Read [Components.txt](../desktop/windows/Components.txt), [AUTHORS.md](../AUTHORS.md)
and all bundled notices. The source archive includes build instructions and
pinned metadata. It contains no Node binary, compiler, Windows executable
or local progress. Do not copy a personal application directory into a release.

- Node.js 24.24.0 x64 is supplied as-is with its upstream `LICENSE`.
  Before a release, review the supported LTS line and security advisories.
  Verify [the signed checksum list](https://nodejs.org/dist/v24.24.0/SHASUMS256.txt.sig)
  against [Node release keys](https://github.com/nodejs/release-keys)
  and compare the [ZIP digest](https://nodejs.org/dist/v24.24.0/SHASUMS256.txt).
  Recheck Authenticode on Windows.
- Debian inputs are pinned from signed distribution metadata. Compare
  updated entries with a verified release index before changing any hash.
  The compiler and 7-Zip are build tools. MinGW-w64 and GCC support code
  and the installer stub have their own terms.
- Version changes must keep the numeric Windows resource, assembly
  manifest, displayed version, notice, smoke test and documentation in
  agreement. Rebuild and recheck all three artifacts. Do not reuse a tag.

## Testing and approval

The [checks workflow](../.github/workflows/checks.yml) passes the test
artifacts between hosted jobs for one day. The Windows test refuses to
run on a personal profile. It verifies checksums, checks the upstream
Node signature, tests a per-user installation, removes Node from the
application's PATH, holds port 4173, runs Edge with an application request
allowlist, saves progress and checks removal. It launches the single-file
edition in startup-check mode and exercises the unpacked ZIP in a path
with spaces and Cyrillic. There is no tag, release, npm publication or
Pages deployment in this workflow.

The hosted test uses a private pipe in place of opening the default
browser via the shell. It runs with a test harness on a provisioned
Windows Server VM. Follow the [manual checklist](TESTING.md) on clean
client versions of Windows before claiming support. Obtain explicit owner
approval for any public Desktop release.

## По-русски

Версия Desktop выпускается отдельно от Core. Изменения установщика,
локальной библиотеки и встроенного Node.js не требуют переиздания npm.
Нативная оболочка запускает только встроенный файл Node.js, проверяет
адрес и открывает обычный браузер. Поэтому в сборке нет второго движка
браузера. Для просмотра нужны установленные на компьютере браузер и кодеки.

1. В чистой копии проверенного коммита на Linux x86-64 с Python от 3.11,
   `curl` и `dpkg-deb` выполните четыре команды в разделе
   [Reproduce from a reviewed commit](#reproduce-from-a-reviewed-commit).
   Нужны три отдельные папки и около 2 ГиБ. Две выходные папки должны
   быть пустыми или отсутствовать.
2. Первая сборка получает указанные в списке пакеты Debian и официальный
   ZIP Node.js. Вторая использует только кэш. Скрипт проверяет SHA-256
   до распаковки, выбирает файлы по списку и сверяет байты в трёх сборках.
   При расхождении хешей остановитесь и проверьте источник. Не подменяйте
   версии автоматически. Сохраните кэш отдельно от репозитория.
3. Проверьте перечень компонентов, уведомления и подпись Node.js.
   Внешние оболочки не подписаны. Сама сборка не публикует релиз.
   На каждой проверяемой Windows выполните [сценарии](TESTING.md).
   Тест Windows Server не подтверждает совместимость с Windows 10 или 11.
4. Перед выпуском заново проверьте обновления безопасности, воспроизводимость,
   права на каждый файл, исходники и согласование владельца. Подробные
   действия пользователя приведены в [руководстве](DESKTOP.md).
