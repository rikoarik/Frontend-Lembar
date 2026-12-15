'use client';

import Image from 'next/image';
import { useRef, type PointerEvent } from 'react';
import styles from './home.module.css';

export function PaperBook() {
  const book = useRef<HTMLDivElement>(null);
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (
      event.pointerType !== 'mouse' ||
      !book.current ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    book.current.style.transform = 'rotateY(' + x * 12 + 'deg) rotateX(' + -y * 10 + 'deg)';
  }

  return (
    <div
      className={styles.scene}
      aria-hidden="true"
      onPointerMove={tilt}
      onPointerLeave={() => book.current?.style.removeProperty('transform')}
    >
      <div className={styles.book} ref={book}>
        <Image src="/forma/pop-up.webp" alt="" width={1254} height={1254} unoptimized preload />
        <span className={styles.plane} />
      </div>
    </div>
  );
}
