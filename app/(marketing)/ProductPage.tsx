'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import styles from './home.module.css';
export function ProductPage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (
      !root.current ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-arrived', '');
          observer.unobserve(entry.target);
        }
      }),
    );
    root.current.querySelectorAll('[data-reveal]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className={styles.home} ref={root}>
      {children}
    </div>
  );
}
