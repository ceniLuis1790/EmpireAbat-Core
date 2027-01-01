// SPDX-FileCopyrightText: 2026 ceniLuis1790
// SPDX-License-Identifier: MIT

// Read-only check of the public distribution. Never install, publish or print account metadata.
import assert from "node:assert/strict";

const name = "empireabat-core";
const version = "0.2.0";
const report = (...values) => console.log((process.env.GITHUB_ACTIONS ? "::notice title=Public distribution::" : "") + values.join(" "));
const options = () => ({ redirect: "error", signal: AbortSignal.timeout(15000) });
const release = await fetch("https://registry.npmjs.org/" + name + "/" + version, options());
assert.equal(release.status, 200);
const pkg = await release.json();
assert.equal(pkg.version, version);
assert.equal(pkg.license, "MIT");
assert.equal(pkg.name, name);
assert.equal(pkg.dist.integrity, "sha512-3bDVQwsCK5la6oGSfaaaJvmZB/0+ZGHceE8VvRIaDGJh2si7xW/MAiW53OIXguKR3zYwVkVO3/kY46iY1IAYvA==");
report("Public registry version, license and archive integrity matched", name, version);

// The HTML frontend and delayed download counters can be unavailable to a CI IP.
// Report that separately from a missing or changed registry package.
try {
  const page = await fetch("https://www.npmjs.com/package/" + name, options());
  const html = await page.text();
  report("npm website HTTP", page.status, "package and version visible",
    page.ok && html.includes(name) && html.includes(version));
} catch {
  report("npm website could not be verified");
}
try {
  const stats = await fetch("https://api.npmjs.org/downloads/point/last-week/" + name, options());
  report("npm weekly downloads endpoint HTTP", stats.status);
  if (stats.ok) {
    const { start, end, downloads, package: id } = await stats.json();
    if (id === name && Number.isSafeInteger(downloads) && [start, end].every(d => /^\d{4}-\d\d-\d\d$/.test(d))) {
      report("npm counter", start, "through", end, downloads, "downloads");
    }
  }
} catch {
  report("npm download counter unavailable");
}
