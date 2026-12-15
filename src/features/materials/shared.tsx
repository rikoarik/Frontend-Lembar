'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Dropdown } from '@/app/components/ui/Dropdown';
import s from './materials.module.css';
export { s };
export type Content = Record<string, string>;
export type Term = { id: string; schoolYear: string; semester: string; active: boolean };
export type Row = {
  favorite?: boolean;
  uses?: number;
  preview?: string;
  id: string;
  mine: boolean;
  state: string;
  revision: number;
  content: Content;
};
export const endpoint = '/v1/school/materials';
export async function api<T>(
  url: string,
  body?: unknown,
  method = body ? 'POST' : 'GET',
): Promise<{ data: T; workspaceId?: string }> {
  const r = await fetch(url, {
    method,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || j?.data == null)
    throw Error(j?.error?.message || 'Data belum bisa dimuat. Coba lagi.');
  return j;
}
export function useList<T>(path: string) {
  const [result, set] = useState<{
    key: string;
    data: T[];
    workspaceId?: string;
    curriculum?: string;
    terms?: Term[];
    error?: string;
  }>();
  const [n, refresh] = useState(0);
  const key = path + '#' + n;
  useEffect(() => {
    let active = true;
    if (path)
      api<T[]>(path)
        .then((j) => {
          if (active) set({ ...j, key });
        })
        .catch((e) => {
          if (active) set({ key, data: [], error: e.message });
        });
    return () => {
      active = false;
    };
  }, [key, path]);
  const current = result?.key === key ? result : undefined;
  return {
    rows: current?.data ?? [],
    workspace: current?.workspaceId,
    curriculum: current?.curriculum,
    terms: current?.terms || [],
    loading: Boolean(path && !current),
    error: current?.error,
    reload: () => refresh((v) => v + 1),
  };
}
export function Icon({ name }: { name: string }) {
  return (
    <span className="material-symbols-outlined" aria-hidden>
      {name}
    </span>
  );
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={s.modal}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className={s.top}>
        <h2>{title}</h2>
        <button type="button" aria-label="Tutup" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Select({
  label,
  value,
  change,
  options,
  disabled,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  options: { id: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <div className={s.field}>
      <span>{label}</span>
      <Dropdown
        disabled={disabled}
        aria-label={label}
        value={value}
        onValueChange={change}
        options={options.map((o) => ({ value: o.id, label: o.label }))}
      />
    </div>
  );
}
export function Fields({
  data,
  change,
  ops = false,
}: {
  data: Content;
  change: (v: Content) => void;
  ops?: boolean;
}) {
  const field = (k: string, label: string, required = false) => (
    <label className={s.field}>
      {label}
      <input
        required={required}
        maxLength={300}
        value={data[k] || ''}
        onChange={(e) => change({ ...data, [k]: e.target.value })}
      />
    </label>
  );
  return (
    <>
      <div className={s.grid}>
        {!ops && (
          <>
            {field('grade', 'Kelas', true)}
            {field('subject', 'Mata pelajaran', true)}
            {field('curriculum', 'Kurikulum')}
            {field('folder', 'Folder')}
            {field('schoolYear', 'Tahun ajaran')}
          </>
        )}
        {!ops && field('chapter', 'Bab')}
        {!ops && field('subchapter', 'Subbab')}
        <Select
          label="Semester"
          value={data.semester || ''}
          options={[
            { id: '', label: 'Semua semester' },
            { id: '1', label: 'Ganjil' },
            { id: '2', label: 'Genap' },
          ]}
          change={(semester) => change({ ...data, semester })}
        />
        {field('reference', 'Referensi')}
      </div>
      {field('description', 'Deskripsi')}
      {field('goal', 'Tujuan pembelajaran')}
      <label className={s.field}>
        Isi materi
        <textarea
          rows={6}
          maxLength={12000}
          placeholder="Tulis atau tempel bahan ajar di sini…"
          value={data.text || ''}
          onChange={(e) => change({ ...data, text: e.target.value })}
        />
      </label>
    </>
  );
}
export function Notice({
  loading,
  error,
  reload,
}: {
  loading: boolean;
  error?: string;
  reload: () => void;
}) {
  return loading ? (
    <div className={s.empty} role="status">
      Memuat materi…
    </div>
  ) : error ? (
    <div className={s.empty} role="alert">
      {error}
      <button onClick={reload}>Coba lagi</button>
    </div>
  ) : null;
}
export function reference(c: Content) {
  return [
    c.title,
    c.grade,
    c.subject,
    c.chapter,
    c.subchapter,
    c.description,
    c.goal,
    c.text,
    c.reference,
  ]
    .filter(Boolean)
    .join('\n');
}
