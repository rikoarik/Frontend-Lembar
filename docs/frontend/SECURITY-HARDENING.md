# Frontend security hardening

- The BFF rejects cross-site and sibling-origin browser writes. Same-origin
  requests and server-to-server clients without browser origin headers retain
  compatibility. Backend JWT and workspace authorization remains mandatory:
  Next.js navigation cookies and decoded JWT claims are not authorization.
- Exam links and guest attempt routes send no-referrer, no-store and noindex
  headers to reduce capability exposure. Existing exam URLs are unchanged.
- HTTPS deployments add HSTS without includeSubDomains or preload so unrelated
  existing subdomains are not affected.

Remaining: nonce-based CSP (requires App Router rendering and browser tests),
full CSRF and cross-tenant E2E coverage, guest attempt credentials, backend
distributed throttling, and live header verification. Verify OAuth, uploads,
share/submit, and payment BFF before promotion.
