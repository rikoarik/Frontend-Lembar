import { NextResponse } from 'next/server';
import { backendFetch } from '@/src/lib/api/session';
import { mockFail } from '@/src/lib/mock-api/preview';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const identifier = typeof body?.identifier === 'string' ? body.identifier.trim() : '';
  if (!identifier) {
    return mockFail('VALIDATION_FAILED', 'Masukkan email atau username.', 400);
  }

  const upstream = await backendFetch('/v1/auth/recovery/request', {
    method: 'POST',
    body: JSON.stringify({
      identifier,
      ...(typeof body?.captchaToken === 'string' ? { captchaToken: body.captchaToken } : {}),
    }),
  }).catch(() => null);

  if (upstream?.status === 429) {
    return mockFail('RATE_LIMITED', 'Terlalu banyak permintaan. Coba lagi nanti.', 429);
  }
  if (!upstream?.ok) {
    const payload = await upstream?.json().catch(() => null);
    if (payload?.error?.code === 'CAPTCHA_REQUIRED') {
      return mockFail('CAPTCHA_REQUIRED', 'Verifikasi diperlukan.', 400);
    }
    return mockFail('NETWORK', 'Pemulihan akun belum tersedia.', 502);
  }
  // Never forward account details, tokens or delivery status.
  return NextResponse.json({ data: { ok: true } }, { status: 202 });
}
