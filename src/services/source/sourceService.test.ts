import { afterEach, expect, it, vi } from 'vitest';
import { sourceService } from './sourceService';

afterEach(() => {
  vi.unstubAllGlobals();
});
it('reserves with JSON and uploads the original PDF bytes', async () => {
  const send = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ data: {} }));
  vi.stubGlobal('fetch', send);
  const file = new File(['%PDF-1.4'], 'qa.pdf', { type: 'application/pdf' });
  await sourceService.createUploadIntent(file.name, file.size, 'workspace', 'key');
  await sourceService.uploadFile(file, '/upload');
  const intent = send.mock.calls[0]![1];
  expect(new Headers(intent.headers).get('content-type')).toBe('application/json');
  expect(JSON.parse(String(intent.body))).toEqual({
    fileName: file.name,
    contentType: file.type,
    sizeBytes: file.size,
  });
  const upload = send.mock.calls[1]![1];
  expect(new Headers(upload.headers).get('content-type')).toBe('application/pdf');
  expect(upload.body).toBe(file);
});
