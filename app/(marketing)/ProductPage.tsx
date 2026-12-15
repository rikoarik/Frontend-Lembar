'use client';

import { type ReactNode, useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import styles from './home.module.css';

export function ProductPage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Reserve only the persistent bar, not the expanded navigation menu.
    const nav = document.querySelector('header.' + styles.navbar + ' > div');
    const footer = document.querySelector('footer.' + styles.footer);
    if (!nav || !footer || !window.ResizeObserver) return;
    const html = document.documentElement;
    const measure = () => {
      html.style.setProperty('--nav-height', nav.getBoundingClientRect().height + 'px');
      html.style.setProperty('--footer-height', footer.getBoundingClientRect().height + 'px');
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(nav);
    sizes.observe(footer);
    return () => {
      sizes.disconnect();
      html.style.removeProperty('--nav-height');
      html.style.removeProperty('--footer-height');
    };
  }, []);
  useEffect(() => {
    if (!root.current || !('IntersectionObserver' in window)) return;
    // Enhance visible content. A missing script or observer never hides a section.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-arrived', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    root.current.querySelectorAll('[data-reveal]').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={root} className={styles.home}>
      {children}
    </div>
  );
}

export function Artwork({ children, className = '' }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 100, damping: 18 });
  const y = useSpring(0, { stiffness: 100, damping: 18 });
  const angle = useTransform(x, [-16, 16], [-3, 3]);
  const { scrollY } = useScroll();
  const lift = useTransform(scrollY, [0, 600], [0, -88]);
  const turn = useTransform(scrollY, [0, 600], [0, 8]);
  useEffect(() => {
    const hero = frame.current?.closest('section');
    if (reduced || !hero) return;
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse' || !hero) return;
      const rect = hero.getBoundingClientRect();
      x.set(((e.clientX - rect.x) / rect.width - 0.5) * 32);
      y.set(((e.clientY - rect.y) / rect.height - 0.5) * 25);
    }
    function reset() {
      x.set(0);
      y.set(0);
    }
    hero.addEventListener('pointermove', move);
    hero.addEventListener('pointerleave', reset);
    return () => {
      hero.removeEventListener('pointermove', move);
      hero.removeEventListener('pointerleave', reset);
      reset();
    };
  }, [reduced, x, y]);
  return (
    <motion.div
      ref={frame}
      className={styles.scene + ' ' + className}
      style={reduced ? {} : { y: lift, rotate: turn }}
    >
      <motion.div style={reduced ? {} : { x, y, rotate: angle }}>{children}</motion.div>
    </motion.div>
  );
}
