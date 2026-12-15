import { useEffect, useState } from 'react';

// Keep the inert panel mounted just long enough for its exit transition.
export function usePresence(open: boolean, duration = 180) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open || !present) return;
    const delay = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : duration;
    const timer = window.setTimeout(() => setPresent(false), delay);
    return () => window.clearTimeout(timer);
  }, [open, present, duration]);
  return open || present;
}
