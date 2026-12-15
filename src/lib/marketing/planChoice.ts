export function chosenPlan(search: string) {
  const plan = new URLSearchParams(search).get('paket');
  return plan === 'plus' || plan === 'pro' ? plan : null;
}
export function afterAuth(home: string, search: string) {
  const plan = chosenPlan(search);
  return home === '/app' && plan ? '/app/pengaturan/langganan?paket=' + plan : home;
}
export function rememberGooglePlan() {
  try {
    const plan = chosenPlan(window.location.search);
    if (plan) sessionStorage.setItem('forma.paket', plan);
    else sessionStorage.removeItem('forma.paket');
  } catch {
    /* Continue to sign-in when storage is disabled. */
  }
}
export function googleDestination(home: string) {
  try {
    const plan = sessionStorage.getItem('forma.paket');
    sessionStorage.removeItem('forma.paket');
    return afterAuth(home, 'paket=' + plan);
  } catch {
    return home;
  }
}
