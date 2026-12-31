# Install and start

Use a maintained Node.js release. Node 24 is the recommended development
environment. The minimum declared version is Node 22. Check the
[workflow runs](https://github.com/ceniLuis1790/EmpireAbat-Core/actions)
for tested combinations of versions and operating systems. Browser checks
use Chromium on Linux.

1. Open the [v0.1.0 release](https://github.com/ceniLuis1790/EmpireAbat-Core/releases/tag/v0.1.0).
   Under **Assets**, select **Source code (zip)** or **Source code (tar.gz)**.
   Compare the digest of that file with the **Source code** block in the release
   notes. The download links at the top of the notes use a commit ID and have
   their own hash block. No separate SHA256SUMS file is attached to v0.1.0.
2. Extract into a fresh user-owned directory with a UTF-8 capable tool. Keep
   the Cyrillic filename intact. Open a terminal in the extracted directory.
3. Run `node --version`, then `node examples/start.js`. No package install,
   account, environment file or internet connection is needed at runtime.
4. Open the complete printed URL on the same machine. Leave the terminal
   running while you use the lesson. Ctrl+C stops it.

The following commands assume the ZIP from **Assets**. If the browser
renamed the download, substitute its actual name. On Windows, use PowerShell.

```powershell
Get-FileHash -Algorithm SHA256 .\EmpireAbat-Core-0.1.0.zip
```

On Linux use `sha256sum EmpireAbat-Core-0.1.0.zip`. On macOS use
`shasum -a 256 EmpireAbat-Core-0.1.0.zip`. A digest checks integrity. Obtain
the reference from the maintainer's release page. Locally rebuilt packages
have a different layout and produce a separate SHA256SUMS in dist/. Never
use a local build digest to verify a GitHub-generated file.

If the page is unavailable, check the exact address and running terminal.
A 403 can mean you changed the host name. For a 404, check the path, name,
case and manifest, then look for links or missing files. For a blank
interactive section, check that you have extracted all files, used HTTP
and loaded the external script and JSON. Do not disable browser security.
