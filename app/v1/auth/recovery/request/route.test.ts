// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { POST } from './route';
import { backendFetch } from '@/src/lib/api/session';
vi.mock('@/src/lib/api/session', async (load) => ({
  ...(await load<typeof import('@/src/lib/api/session')>()),
  backendFetch: vi.fn(),
}));
const send = () =>
  POST(
    new Request('https://example.test/v1/auth/recovery/request', {
      method: 'POST',
      body: JSON.stringify({ identifier: '  guru  ' }),
    }),
  );
it('returns neutral acceptance and never forwards account details', async () => {
  vi.mocked(backendFetch).mockResolvedValueOnce(
    Response.json({ message: 'private' }, { status: 202 }),
  );
  const response = await send();
  expect(backendFetch).toHaveBeenCalledWith('/v1/auth/recovery/request', {
    method: 'POST',
    body: JSON.stringify({ identifier: 'guru' }),
  });
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ data: { ok: true } });
});
it('does not claim a successful request if the backend fails', async () => {
  vi.mocked(backendFetch).mockRejectedValueOnce(new Error('offline'));
  expect((await send()).status).toBe(502);
});
