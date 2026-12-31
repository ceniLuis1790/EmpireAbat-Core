# Security

Use the latest reviewed 0.1.x version for testing. There is no long-term
support promise. Report security issues privately using the repository's
**Security → Report a vulnerability** button when available. If absent,
request a private reporting channel from the maintainer with a neutral
issue title only. Keep the details private until the channel is established.
Do not post exploit details, logs, personal data or lesson files publicly.

Include the version, platform, expected behavior, observed impact and a
minimal reproduction using invented data in the private report. The maintainer
will review scope, prepare a regression test and coordinate a fix and notice.

## Deployment assumptions

Only serve files you trust and have permission to use. Treat the lesson
directory and all its ancestors as trusted. Keep the tree unchanged and
unwritable by others throughout the session. A filesystem check cannot prevent
a concurrent replacement. Do not mount a shared upload folder as a lesson.

The HTTP server listens on 127.0.0.1. Anyone with local access can request
listed files. Never proxy or tunnel the port. The server has no authentication,
TLS, submission endpoint or student records. Keep private information out of
the server and URLs. Browser history and other software may retain URLs.

CSP and literal rendering of JSON reduce risk. Lesson scripts remain executable
code. Review them before running them. Do not calculate script hashes or
content types from untrusted input. Limit assets to small files. A complete
file is loaded for each request, including HEAD.
