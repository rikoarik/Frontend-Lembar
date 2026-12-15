import { useEffect, useState } from 'react';

// Keep the inert panel mounted just long enough for its exit transition.
export function usePresence(open: boolean, duration = 180) {
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) {
      setPresent(true);
    } else if (present) {
      const timer = window.setTimeout(() => setPresent(false), duration);
      return () => window.clearTimeout(timer);
    }
  }, [open, present, duration]);
  return open || present;
}
