'use client';
import { useEffect, useRef, type ReactNode } from 'react';

export function AdminDialog({
  children,
  onDismiss,
  label,
  side = false,
}: {
  children: ReactNode;
  onDismiss: () => void;
  label: string;
  side?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (dialog.showModal) dialog.showModal();
    else dialog.open = true;
    return () => dialog.close?.();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="admin-dialog"
      data-side={side}
      onCancel={(e) => {
        e.preventDefault();
        onDismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onDismiss();
      }}
    >
      {children}
    </dialog>
  );
}
