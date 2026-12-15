'use client';

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type KeyboardEvent,
  type AriaAttributes,
} from 'react';
import { usePresence } from './usePresence';
import { createPortal } from 'react-dom';
import { ArrowDown2, TickCircle } from 'iconsax-react';
import styles from './Dropdown.module.css';

type Choice = { value: string; label: string; search?: string };
type Props = AriaAttributes & {
  id?: string;
  options: readonly Choice[];
  value: string | number;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  variant?: 'field' | 'country' | 'language' | 'workspace' | 'icon';
  display?: ReactNode;
  listLabel?: string;
};

export function Dropdown({
  id,
  options,
  value,
  onValueChange,
  disabled,
  required,
  className = '',
  variant = 'field',
  display,
  listLabel,
  ...aria
}: Props) {
  const uid = useId();
  const control = id ?? uid;
  const list = uid + '-list';
  const button = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const buffer = useRef({ time: 0, query: '' });
  const [host, setHost] = useState<Element | null>(null);
  function preparePopup(trigger: HTMLButtonElement) {
    setHost(trigger.closest('dialog[open], [role=dialog][aria-modal=true]') ?? document.body);
  }
  const [cursor, move] = useState<number | null>(null);
  const selected = options.findIndex((item) => item.value === String(value));
  const active = Math.min(cursor ?? Math.max(0, selected), options.length - 1);
  const open = !!host && cursor !== null && !disabled && options.length > 0;
  const present = usePresence(open);
  function close() {
    move(null);
    buffer.current.query = '';
  }
  function commit(index: number) {
    const item = options[index];
    if (!item) return;
    close();
    button.current?.focus({ preventScroll: true });
    if (index !== selected) onValueChange(item.value);
  }
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = button.current!,
      panel = popup.current!;
    function place() {
      const box = trigger.getBoundingClientRect();
      const w = document.documentElement.clientWidth || window.innerWidth;
      const h = window.visualViewport?.height ?? window.innerHeight;
      const above = box.top - 14,
        below = h - box.bottom - 14;
      if (box.bottom < 0 || box.top > h) {
        move(null);
        return;
      }
      const up = below < Math.min(panel.scrollHeight, 300) && above > below;
      const width = Math.min(
        w - 20,
        Math.max(
          box.width,
          variant === 'country' ? 245 : variant === 'workspace' || variant === 'icon' ? 240 : 165,
        ),
      );
      Object.assign(panel.style, {
        transformOrigin: up ? 'bottom' : 'top',
        width: width + 'px',
        left: Math.max(10, Math.min(box.left, w - width - 10)) + 'px',
        maxHeight: Math.max(0, Math.min(312, up ? above : below)) + 'px',
        top: up ? 'auto' : box.bottom + 6 + 'px',
        bottom: up ? window.innerHeight - box.top + 6 + 'px' : 'auto',
      });
    }
    function outside(e: Event) {
      if (!panel.contains(e.target as Node) && !trigger.contains(e.target as Node)) close();
    }
    function scroll(e: Event) {
      if (e.target !== panel) place();
    }
    place();
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    window.addEventListener('resize', place);
    window.visualViewport?.addEventListener('resize', place);
    window.addEventListener('scroll', scroll, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      window.removeEventListener('resize', place);
      window.visualViewport?.removeEventListener('resize', place);
      window.removeEventListener('scroll', scroll, true);
    };
  }, [open, variant, options.length]);
  useLayoutEffect(() => {
    if (!open) return;
    const panel = popup.current!,
      item = panel.children[active] as HTMLElement;
    if (item.offsetTop < panel.scrollTop) panel.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > panel.scrollTop + panel.clientHeight)
      panel.scrollTop = item.offsetTop + item.offsetHeight - panel.clientHeight;
  }, [open, active]);
  function keydown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === 'Tab') {
      close();
      return;
    }
    if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
      return;
    }
    if (!open) preparePopup(e.currentTarget);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (open) commit(active);
      else move(Math.max(0, selected));
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      if (e.key === 'Home') move(0);
      else if (e.key === 'End') move(options.length - 1);
      else
        move(
          !open
            ? Math.max(0, selected)
            : Math.max(0, Math.min(options.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1))),
        );
      return;
    }
    if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    const time = Date.now();
    const query = (
      (time - buffer.current.time < 700 ? buffer.current.query : '') + e.key
    ).toLocaleLowerCase();
    buffer.current = { time, query };
    const match = options.findIndex((o) =>
      (o.search ?? o.label).toLocaleLowerCase().startsWith(query),
    );
    if (match >= 0) move(match);
  }
  return (
    <>
      <button
        {...aria}
        type="button"
        role="combobox"
        id={control}
        ref={button}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-required={required}
        aria-controls={open ? list : undefined}
        aria-activedescendant={open ? list + '-' + active : undefined}
        disabled={disabled || !options.length}
        value={value}
        className={styles.trigger + ' ' + styles[variant] + ' ' + className}
        data-option-count={options.length}
        data-dropdown={variant}
        data-placeholder={value === ''}
        onClick={(e) => {
          if (open) close();
          else {
            preparePopup(e.currentTarget);
            move(Math.max(0, selected));
          }
        }}
        onKeyDown={keydown}
      >
        <span className={styles.value}>{display ?? (options[selected] ?? options[0])?.label}</span>
        {variant !== 'icon' && (
          <ArrowDown2 className={styles.arrow} size={16} color="currentColor" aria-hidden />
        )}
      </button>
      {host &&
        present &&
        createPortal(
          <div
            id={list}
            ref={popup}
            role="listbox"
            inert={!open}
            aria-hidden={!open}
            aria-label={open ? (listLabel ?? aria['aria-label']) : undefined}
            aria-labelledby={!open || listLabel || aria['aria-label'] ? undefined : control}
            className={styles.menu}
            data-dropdown-popup=""
            onMouseDown={(e) => e.preventDefault()}
          >
            {options.map((o, i) => (
              <div
                key={o.value}
                id={list + '-' + i}
                role="option"
                data-value={o.value}
                data-highlighted={active === i}
                aria-selected={i === selected}
                onPointerMove={(e) => {
                  if (e.pointerType === 'mouse' && i !== active) move(i);
                }}
                onClick={() => commit(i)}
              >
                <span>{o.label}</span>
                {i === selected && (
                  <TickCircle size={18} color="currentColor" variant="Bold" aria-hidden />
                )}
              </div>
            ))}
          </div>,
          host,
        )}
    </>
  );
}
