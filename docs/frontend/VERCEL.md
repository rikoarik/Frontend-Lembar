# Vercel deployment

Import the GitHub repository with Next.js framework detection, root directory
`.`, Node.js 22, pnpm from package.json, and production branch `main`.

## Frontend environment

| Key                           | Value or requirement                                                         |
| ----------------------------- | ---------------------------------------------------------------------------- |
| NEXT_PUBLIC_APP_ENV           | production (preview on Preview)                                              |
| NEXT_PUBLIC_APP_URL           | Canonical HTTPS frontend origin                                              |
| NEXT_PUBLIC_SITE_URL          | Same canonical HTTPS frontend origin                                         |
| NEXT_PUBLIC_API_BASE_URL      | /v1                                                                          |
| NEXT_PUBLIC_API_MODE          | live                                                                         |
| BACKEND_API_BASE_URL          | https://api.lembar.web.id (until backend migration passes acceptance checks) |
| NEXT_PUBLIC_ANALYTICS_ENABLED | false unless analytics is configured                                         |

Keep database passwords, JWT secrets and provider credentials in backend-only
environment variables. Do not publish them with NEXT*PUBLIC*. Do not change
the price-publishing decision as part of a deployment.

The existing BFF preserves the same-origin /v1 routes. Public plan reads use the
backend directly on Vercel to avoid preview deployment protection and self-fetch
failures. Existing production OAuth callback and backend PUBLIC_APP_URL must
match the frontend domain before changing domains. Keep the VPS API and worker
active until the replacement is verified.

## Acceptance

Confirm registration, login, Google OAuth, live catalog, source upload, question
generation, PDF export, student share/submit and teacher results against the
intended backend. Never switch the production API to a preview with empty or
in-memory storage.
