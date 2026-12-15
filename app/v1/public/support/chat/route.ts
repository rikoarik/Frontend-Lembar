import { NextResponse } from 'next/server';
import { backendFetch } from '@/src/lib/api/session';

const FALLBACK = {
  data: {
    answered: false,
    message: 'Maaf, layanan chat sedang tidak tersedia.',
    whatsappUrl: 'https://wa.me/6285784255112',
  },
};

export async function POST(request: Request) {
  let message = '';
  try {
    const body = (await request.json()) as { message?: unknown };
    message = typeof body.message === 'string' ? body.message.trim() : '';
  } catch {
    return NextResponse.json({ error: { message: 'Permintaan tidak valid.' } }, { status: 400 });
  }

  if (!message || message.length > 500) {
    return NextResponse.json(
      { error: { message: 'Pesan wajib diisi dan maksimal 500 karakter.' } },
      { status: 400 },
    );
  }

  // Keep basic help available during an upstream outage.
  function unavailable() {
    if (
      /^(?:bagaimana (?:cara(?:nya)? )?|cara )(?:mem)?buat soal(?: di forma class)?[?.! ]*$/i.test(
        message,
      )
    ) {
      return NextResponse.json({
        data: {
          answered: true,
          message:
            'Masuk ke ruang guru dan pilih Buat Soal. Pilih materi dari kurikulum atau unggah PDF, lalu tentukan jenis dan jumlah soal. Buat draf, periksa soal dan kunci, lalu finalkan sebelum membagikan tautan.',
        },
      });
    }
    return NextResponse.json(FALLBACK, { status: 502 });
  }

  try {
    const upstream = await backendFetch('/v1/public/support/chat', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
    const body = await upstream.json().catch(() => null);
    if (upstream.status === 429) return NextResponse.json(FALLBACK, { status: 429 });
    if (!upstream.ok || typeof body?.data?.message !== 'string') {
      return unavailable();
    }
    return NextResponse.json(body, { status: 200 });
  } catch {
    return unavailable();
  }
}
