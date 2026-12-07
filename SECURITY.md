# Security Policy

## Reporting a vulnerability

If you discover a security issue affecting `ownyourintelligence.ai` (for example a broken redirect, CSP bypass, XSS issue, or exposed credential), please **do not** open a public GitHub issue with exploit details.

Instead, report it privately using [GitHub Private Vulnerability Reporting](https://github.com/Kim-Thurdekoos-Technologies/ownyourintelligence.ai/security/advisories/new) on this repository. We aim to acknowledge reports within two business days.

## Security architecture of this repository

- **Static-only delivery:** The site compiles to static HTML, CSS, and minimal assets served from Cloudflare Workers Static Assets with no application database or server-side login.
- **Enforcing headers:** `public/_headers` sets HSTS (`includeSubDomains`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, and an enforcing `Content-Security-Policy` without `unsafe-inline` or `unsafe-eval`.
- **Zero cloud secrets in GitHub Actions:** CI workflows run with read-only `GITHUB_TOKEN` permissions and zero Cloudflare API tokens. Untrusted fork pull requests cannot access deployment credentials or trigger Cloudflare builds.
- **Release-gated analytics:** Google Analytics 4 (`G-6TRQE31F9H`) loads only on production release builds and is verified by `scripts/verify-release.mjs` and unit tests. Preview and development builds make zero third-party requests.
- **Supply-chain controls:** GitHub Actions are pinned to full commit SHAs, Dependabot updates npm and Actions weekly, and GitHub secret scanning with push protection is enabled.
