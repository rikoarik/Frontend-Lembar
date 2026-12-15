import { afterEach, expect, it, vi } from 'vitest';
import type { NextRequest } from 'next/server';
import { POST } from '../v1/generate/submit/route';
import { INITIAL_COMPOSITION_VALUES } from '@/src/features/generate/types';
import { generateMutations } from '@/src/services/generate/generateMutations';

const upstream = vi.hoisted(() => vi.fn());
vi.mock('@/src/lib/api/session', () => ({
  backendFetch: upstream,
  JWT_COOKIE: 'jwt',
  SESSION_COOKIE: 'session',
  TRIAL_DEVICE_COOKIE: 'trial',
}));
vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === 'jwt'
        ? {
            value:
              'test.' +
              Buffer.from(JSON.stringify({ workspaceId: 'workspace', userId: 'teacher' })).toString(
                'base64url',
              ) +
              '.test',
          }
        : undefined,
  }),
}));
afterEach(() => {
  upstream.mockReset();
  vi.unstubAllGlobals();
});

function submit() {
  return POST(
    new Request('http://localhost/v1/generate/submit', {
      method: 'POST',
      headers: { 'Idempotency-Key': 'attempt' },
      body: JSON.stringify({ ...INITIAL_COMPOSITION_VALUES, reviewMode: 'detail' }),
    }) as NextRequest,
  );
}
const assessment = { assessment: { id: 'a' }, version: { id: 'v' } };
it('persists review mode and uses separate idempotency keys for assessment and job', async () => {
  upstream
    .mockResolvedValueOnce(Response.json(assessment))
    .mockResolvedValueOnce(Response.json({ jobId: 'job' }));
  const response = await submit();
  expect(await response.json()).toMatchObject({ data: { jobId: 'job', status: 'accepted' } });
  const first = upstream.mock.calls[0][1];
  expect(first.headers['Idempotency-Key']).toBe('attempt:assessment');
  expect(JSON.parse(first.body).reviewMode).toBe('detail');
  expect(JSON.parse(upstream.mock.calls[1][1].body)).toMatchObject({
    idempotencyKey: 'attempt:generation',
    payload: { reviewMode: 'detail', assessmentVersionId: 'v' },
  });
});
it('stops before enqueue if assessment creation returns no version', async () => {
  upstream.mockResolvedValueOnce(Response.json({ assessment: { id: 'a' } }));
  expect((await submit()).status).toBe(502);
  expect(upstream).toHaveBeenCalledTimes(1);
});
it('rejects a success response without a job id', async () => {
  upstream
    .mockResolvedValueOnce(Response.json(assessment))
    .mockResolvedValueOnce(Response.json({}));
  expect((await submit()).status).toBe(502);
});
it('preserves quota errors', async () => {
  upstream
    .mockResolvedValueOnce(Response.json(assessment))
    .mockResolvedValueOnce(Response.json({ error: { code: 'QUOTA_EXHAUSTED' } }, { status: 429 }));
  const response = await submit();
  expect(response.status).toBe(429);
  expect((await response.json()).error.code).toBe('QUOTA_EXHAUSTED');
});
it.each(['{}', 'not json', '{"data":{"status":"accepted","jobId":" "}}'])(
  'returns a client error on malformed success %s',
  async (body) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body)));
    const result = await generateMutations.submitConfiguration(
      INITIAL_COMPOSITION_VALUES,
      'workspace',
      'attempt',
    );
    expect(result).toMatchObject({ ok: false, error: { httpStatus: 502 } });
  },
);
