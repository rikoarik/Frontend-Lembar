'use client';
import { useState } from 'react';
import { api, Icon, Modal, s, Select } from './shared';
export type NodeItem = {
  id: string;
  label: string;
  parent?: string | null;
  code?: string;
  text?: string;
  archived?: boolean;
};
export const structure = '/v1/admin/catalog/structure';
export function SortList({ items, save }: { items: NodeItem[]; save: (ids: string[]) => void }) {
  const [drag, start] = useState('');
  function move(from: string, to: number) {
    const ids = items.map((i) => i.id),
      i = ids.indexOf(from);
    if (i < 0 || i === to || to < 0 || to >= items.length) return;
    ids.splice(i, 1);
    ids.splice(to, 0, from);
    save(ids);
  }
  return (
    <div className={s.list}>
      {items.map((n, i) => (
        <div
          className={s.row}
          key={n.id}
          draggable
          onDragStart={() => start(n.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            move(drag, i);
            start('');
          }}
          onDragEnd={() => start('')}
        >
          <Icon name="drag_indicator" />
          <span className="min-w-0 flex-1">{n.label}</span>
          {[-1, 1].map((d) => (
            <button
              type="button"
              key={d}
              disabled={!items[i + d]}
              aria-label={(d < 0 ? 'Naikkan ' : 'Turunkan ') + n.label}
              onClick={() => move(n.id, i + d)}
            >
              <Icon name={d < 0 ? 'arrow_upward' : 'arrow_downward'} />
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
export function Structure({
  scope,
  items,
  cp,
  materials = [],
  reload,
}: {
  scope: string;
  items: NodeItem[];
  cp?: NodeItem[];
  materials?: NodeItem[];
  reload: () => void;
}) {
  const levels = scope === 'levels';
  const [selected, pick] = useState<NodeItem>(),
    [action, setAction] = useState(''),
    [value, set] = useState(''),
    [code, setCode] = useState(''),
    [parent, choose] = useState(''),
    [err, fail] = useState(''),
    [busy, lock] = useState(false);
  function show(a: string, n?: NodeItem) {
    setAction(a);
    pick(n);
    set(n?.text || n?.label || '');
    setCode(n?.code || '');
    choose(n?.parent || '');
    fail('');
  }
  async function run(a: string, ids?: string[]) {
    lock(true);
    fail('');
    try {
      await api(structure, { scope, action: a, id: selected?.id, label: value, code, parent, ids });
      show('');
      reload();
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const roots = items.filter((n) => !n.parent);
  const children = (id: string) => items.filter((n) => n.parent === id);
  const title = levels ? 'Jenjang kustom' : 'Bab dan subbab';
  function line(n: NodeItem, isCP = false) {
    return (
      <div className={s.row} key={n.id}>
        <span className="min-w-0 flex-1">
          {n.label}
          {n.archived ? ' · Arsip' : ''}
        </span>
        {!n.archived && <button onClick={() => show(isCP ? 'edit-cp' : 'save', n)}>Edit</button>}
        <button
          onClick={() => show(isCP ? (n.archived ? 'restore-cp' : 'archive-cp') : 'remove', n)}
        >
          {isCP ? (n.archived ? 'Pulihkan' : 'Arsipkan') : 'Hapus'}
        </button>
      </div>
    );
  }
  return (
    <div className={s.root}>
      <details className={s.organize}>
        <summary>
          {title} · {items.length}
        </summary>
        <button onClick={() => show('save')}>
          + {levels ? 'Tambah jenjang' : 'Tambah bab atau subbab'}
        </button>
        {roots.map((n) => (
          <div className={s.list} key={n.id}>
            {line(n)}
            <div className="pl-5">{children(n.id).map((child) => line(child))}</div>
          </div>
        ))}
        {roots.length > 1 && (
          <button onClick={() => show('order')}>Urutkan {levels ? 'jenjang' : 'bab'}</button>
        )}
      </details>
      {cp && (
        <details className={s.organize}>
          <summary>Kelola capaian pembelajaran · {cp.length}</summary>
          {cp.map((n) =>
            n.code && n.code !== 'CP' ? (
              line(n, true)
            ) : (
              <p key={n.id}>{n.label} · Referensi resmi</p>
            ),
          )}
        </details>
      )}
      {materials.length > 1 && (
        <button onClick={() => show('order-material')}>Urutkan materi</button>
      )}
      {action && (
        <Modal
          title={
            action === 'save'
              ? title
              : action === 'edit-cp'
                ? 'Edit capaian pembelajaran'
                : action.startsWith('order')
                  ? 'Atur urutan'
                  : action === 'remove'
                    ? 'Hapus data?'
                    : action === 'archive-cp'
                      ? 'Arsipkan CP?'
                      : 'Pulihkan CP?'
          }
          close={() => {
            if (!busy) show('');
          }}
        >
          {action.startsWith('order') ? (
            <>
              <p>Geser baris atau gunakan panah. Perubahan langsung tersimpan.</p>
              <SortList
                items={action === 'order' ? roots : materials}
                save={(ids) => {
                  if (!busy) void run(action, ids);
                }}
              />
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run(action);
              }}
            >
              {action === 'save' || action === 'edit-cp' ? (
                <>
                  {!levels && !selected && (
                    <Select
                      label="Bab induk"
                      value={parent}
                      options={[{ id: '', label: 'Tanpa induk · bab baru' }, ...roots]}
                      change={choose}
                    />
                  )}
                  {action === 'edit-cp' && (
                    <label className={s.field}>
                      Kode CP
                      <input required value={code} onChange={(e) => setCode(e.target.value)} />
                    </label>
                  )}
                  <label className={s.field}>
                    {action === 'edit-cp'
                      ? 'Capaian'
                      : levels
                        ? 'Nama jenjang'
                        : parent
                          ? 'Nama subbab'
                          : 'Nama bab'}
                    <textarea
                      required
                      maxLength={action === 'edit-cp' ? 3000 : 120}
                      value={value}
                      onChange={(e) => set(e.target.value)}
                    />
                  </label>
                </>
              ) : (
                <p>{value}</p>
              )}
              <button className={s.primary} disabled={busy}>
                {action === 'save' || action === 'edit-cp' ? 'Simpan' : 'Konfirmasi'}
              </button>
            </form>
          )}
          {err && <p role="alert">{err}</p>}
        </Modal>
      )}
    </div>
  );
}
export function chapterOptions(items: NodeItem[], parent = '') {
  return [
    { id: '', label: parent ? 'Tanpa subbab' : 'Tanpa bab' },
    ...items.filter((n) => (n.parent || '') === parent),
  ];
}
