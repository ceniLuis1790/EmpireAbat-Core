# Install and start

Use a maintained Node.js release. Node 24 is the recommended development
environment. The minimum declared version is Node 22. Check the
[workflow runs](https://github.com/ceniLuis1790/EmpireAbat-Core/actions)
for tested combinations of versions and operating systems. Browser checks
use Chromium on Linux.

1. Download a named ZIP or tar.gz asset and SHA256SUMS from the same
   [release](https://github.com/ceniLuis1790/EmpireAbat-Core/releases).
   Compare the digest of the downloaded archive with the corresponding line
   before extracting. GitHub's automatic source archives have different bytes.
2. Extract into a fresh user-owned directory with a UTF-8 capable tool. Keep
   the Cyrillic filename intact. Open a terminal in the extracted directory.
3. Run `node --version`, then `node examples/start.js`. No package install,
   account, environment file or internet connection is needed at runtime.
4. Open the complete printed URL on the same machine. Leave the terminal
   running while you use the lesson. Ctrl+C stops it.

To calculate the ZIP digest on Windows, use PowerShell.

```powershell
Get-FileHash -Algorithm SHA256 .\EmpireAbat-Core-0.1.0.zip
```

On Linux use `sha256sum EmpireAbat-Core-0.1.0.zip`. On macOS use
`shasum -a 256 EmpireAbat-Core-0.1.0.zip`. A digest checks integrity. Obtain
the reference from the maintainer's release page.

If the page is unavailable, check the exact address and running terminal.
A 403 can mean you changed the host name. For a 404, check the path, name,
case and manifest, then look for links or missing files. For a blank
interactive section, check that you have extracted all files, used HTTP
and loaded the external script and JSON. Do not disable browser security.
