'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { recordMarketing } from '@/src/lib/marketing/metrics';
export default function Journey() {
  const path = usePathname();
  const last = useRef('');
  useEffect(() => {
    if (last.current !== path) {
      last.current = path;
      recordMarketing(path === '/untuk-sekolah' ? 'school_view' : 'landing_view');
    }
    let touched = false;
    const listen = (e: Event) => {
      if (!(e.target instanceof Element)) return;
      const link = e.target.closest('a');
      if (link) {
        const tag = link.dataset.tracking;
        const destination = link.pathname;
        if (tag || ['/daftar', '/kontak', '/harga', '/untuk-sekolah'].includes(destination)) {
          const known = ['feature-start', 'home-start', 'home-example', 'sample-download'];
          recordMarketing(
            'cta_click',
            tag && known.includes(tag) ? tag : link.closest('header') ? 'header' : 'body',
          );
        }
      } else if (!touched && e.target.closest('.fc-tabs button,.fc-lab button,.fc-lab select')) {
        touched = true;
        recordMarketing('example_try');
      }
    };
    document.addEventListener('click', listen);
    document.addEventListener('change', listen);
    return () => {
      document.removeEventListener('click', listen);
      document.removeEventListener('change', listen);
    };
  }, [path]);
  return null;
}
