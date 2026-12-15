import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { proxy } from './proxy';

function jwt(payload: Record<string, unknown>) {
  const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString('base64url');
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(payload)}.signature`;
}

function request(path: string, cookies = '') {
  return new NextRequest(`http://localhost${path}`, {
    headers: cookies ? { cookie: cookies } : undefined,
  });
}

describe('proxy session guards', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('redirects an expired JWT to login and clears session cookies', () => {
    const token = jwt({ exp: Math.floor(Date.now() / 1000) - 60, roles: ['superadmin'] });
    const response = proxy(
      request(
        '/ops',
        `lembar_token=${token}; lembar_roles=superadmin; lembar_active_workspace=ws_expired`,
      ),
    );

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost/masuk');
    expect(response.cookies.get('lembar_token')).toMatchObject({
      value: '',
      path: '/',
      maxAge: 0,
    });
    expect(response.cookies.get('lembar_active_workspace')).toMatchObject({
      value: '',
      path: '/',
      maxAge: 0,
    });
  });

  it('does not redirect a rejected session back into the protected layout', () => {
    const token = jwt({ exp: Math.floor(Date.now() / 1000) + 600, roles: ['teacher'] });
    const response = proxy(request('/masuk?session=expired', `lembar_token=${token}`));
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('allows a fresh superadmin JWT into the ops shell', () => {
    const token = jwt({ exp: Math.floor(Date.now() / 1000) + 600, roles: ['superadmin'] });
    const response = proxy(request('/ops', `lembar_token=${token}; lembar_roles=superadmin`));

    expect(response.status).toBe(200);
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('does not accept literal mock sessions in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_API_MODE', 'mock');

    const response = proxy(request('/ops', 'lembar_session=ops; lembar_roles=superadmin'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost/masuk');
  });

  it('keeps mock sessions available in non-production preview mode', () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('NEXT_PUBLIC_API_MODE', 'mock');

    const response = proxy(request('/ops', 'lembar_session=ops; lembar_roles=superadmin'));

    expect(response.status).toBe(200);
  });
});

describe('BFF origin protection', () => {
  it('rejects cross-site browser writes including login and guest submission', () => {
    for (const path of ['/v1/auth/login', '/v1/public/shares/token/attempts/id/submit']) {
      const response = proxy(
        new NextRequest(`https://app.example.test${path}`, {
          method: 'POST',
          headers: { origin: 'https://untrusted.example', 'sec-fetch-site': 'cross-site' },
        }),
      );
      expect(response.status).toBe(403);
    }
  });

  it('rejects sibling-origin writes', () => {
    const response = proxy(
      new NextRequest('https://app.example.test/v1/auth/logout', {
        method: 'POST',
        headers: { origin: 'https://other.example.test', 'sec-fetch-site': 'same-site' },
      }),
    );
    expect(response.status).toBe(403);
  });

  it('allows same-origin API writes and non-browser API requests', () => {
    const cases: HeadersInit[] = [
      { origin: 'https://app.example.test', 'sec-fetch-site': 'same-origin' },
      {},
    ];
    for (const headers of cases) {
      const response = proxy(
        new NextRequest('https://app.example.test/v1/auth/login', {
          method: 'POST',
          headers: new Headers(headers),
        }),
      );
      expect(response.headers.get('x-middleware-next')).toBe('1');
    }
  });
});
