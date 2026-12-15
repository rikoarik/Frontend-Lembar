import { expect, it } from 'vitest';
import { afterAuth, googleDestination, rememberGooglePlan } from '../planChoice';
it('preserves only recognised teacher upgrade choices and respects role destinations', () => {
  expect(afterAuth('/app', '?paket=plus')).toBe('/app/pengaturan/langganan?paket=plus');
  expect(afterAuth('/app', '?paket=other')).toBe('/app');
  expect(afterAuth('/school', '?paket=pro')).toBe('/school');
  expect(afterAuth('/ops', '?paket=plus')).toBe('/ops');
});
it('consumes a pending Google plan once', () => {
  window.history.replaceState({}, '', '/daftar?paket=pro');
  rememberGooglePlan();
  expect(googleDestination('/app')).toBe('/app/pengaturan/langganan?paket=pro');
  expect(googleDestination('/app')).toBe('/app');
  window.history.replaceState({}, '', '/');
});
