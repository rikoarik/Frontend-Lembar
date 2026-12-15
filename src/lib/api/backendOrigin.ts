/** Server runtime API origin. No dependency on Next request headers or cookies. */
export function backendBaseUrl(): string {
  const raw =
    process.env.BACKEND_API_BASE_URL ||
    process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL ||
    'https://api.lembar.web.id';
  return raw.replace(/\/$/, '');
}
