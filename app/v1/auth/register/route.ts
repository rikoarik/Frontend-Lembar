import { NextResponse } from 'next/server';
import { authSuccessPayload, isMockApiMode, mockFail, mockOk } from '@/src/lib/mock-api/preview';
import {
  authSuccessFromBackend,
  backendFetch,
  jwtCookieOptions,
  SESSION_COOKIE,
  type BackendAuthResponse,
} from '@/src/lib/api/session';

export async function POST(request: Request) {
  const clientIp = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  let body: {
    username?: string;
    email?: string;
    phone?: string;
    password?: string;
    name?: string;
  } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return mockFail('VALIDATION_FAILED', 'Periksa kembali isian formulir.', 400);
  }

  if (isMockApiMode()) {
    if (!body.username || !body.email || !body.phone || !body.password) {
      return mockFail('VALIDATION_FAILED', 'Lengkapi semua isian.', 400, {
        username: body.username ? [] : ['Wajib diisi.'],
        email: body.email ? [] : ['Wajib diisi.'],
        phone: body.phone ? [] : ['Wajib diisi.'],
        password: body.password ? [] : ['Wajib diisi.'],
      });
    }
    if (body.email === 'demo@example.com') {
      return mockFail('DUPLICATE_RESOURCE', 'Email sudah terdaftar.', 409, {
        email: ['Email sudah terdaftar.'],
      });
    }
    return mockOk(authSuccessPayload(), { setSession: true });
  }

  const email = String(body.email ?? '').trim();
  const password = String(body.password ?? '');
  const username = String(body.username ?? body.name ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const name = username;

  if (!email || !password || !username || !phone) {
    return mockFail(
      'VALIDATION_FAILED',
      'Lengkapi username, email, telepon, dan kata sandi.',
      400,
      {
        email: email ? [] : ['Wajib diisi.'],
        username: username ? [] : ['Wajib diisi.'],
        phone: phone ? [] : ['Wajib diisi.'],
        password: password ? [] : ['Wajib diisi.'],
      },
    );
  }

  const upstream = await backendFetch('/v1/auth/register', {
    method: 'POST',
    headers: clientIp ? { 'x-forwarded-for': clientIp } : undefined,
    body: JSON.stringify({
      email,
      password,
      username,
      name,
      phone,
    }),
  }).catch(() => null);

  if (!upstream || upstream.status >= 500) {
    return mockFail('REGISTRATION_UNAVAILABLE', 'Layanan pendaftaran tidak tersedia.', 502);
  }
  if (upstream.status === 429) {
    return mockFail('RATE_LIMITED', 'Terlalu banyak permintaan. Coba lagi nanti.', 429);
  }
  if (!upstream.ok) {
    const payload = await upstream.json().catch(() => null);
    const message = payload?.error?.message || 'Gagal membuat akun.';
    const lower = String(message).toLowerCase();
    const fieldErrors: Record<string, string[]> = {};
    let code = 'UNKNOWN';
    let status = upstream.status || 500;

    if (lower.includes('email')) {
      code = 'DUPLICATE_RESOURCE';
      fieldErrors.email = [message];
      status = 409;
    } else if (lower.includes('username')) {
      code = 'DUPLICATE_RESOURCE';
      fieldErrors.username = [message];
      status = 409;
    } else if (lower.includes('telepon') || lower.includes('phone')) {
      code = 'DUPLICATE_RESOURCE';
      fieldErrors.phone = [message];
      status = 409;
    } else if (lower.includes('kata sandi') || lower.includes('password')) {
      code = 'VALIDATION_FAILED';
      fieldErrors.password = [message];
      status = 400;
    } else if (upstream.status === 400) {
      code = 'VALIDATION_FAILED';
      status = 400;
    }

    return mockFail(code, message, status, fieldErrors);
  }

  const auth = (await upstream.json().catch(() => null)) as BackendAuthResponse;
  if (!auth?.token || !auth?.user) {
    return mockFail('REGISTRATION_UNAVAILABLE', 'Respons registrasi tidak valid.', 502);
  }

  const response = NextResponse.json({ data: authSuccessFromBackend(auth) }, { status: 201 });
  response.cookies.set(jwtCookieOptions(auth.token));
  response.cookies.set({ name: SESSION_COOKIE, value: '', path: '/', maxAge: 0 });
  return response;
}
