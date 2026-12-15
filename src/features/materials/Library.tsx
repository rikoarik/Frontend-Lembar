'use client';
import { Terms } from './Terms';
import { useState } from 'react';
import Link from 'next/link';
import { PrivatePdfSource } from '@/src/features/pdf-source';
import {
  Fields,
  Modal,
  Notice,
  Select,
  Icon,
  s,
  api,
  endpoint,
  useList,
  reference,
  type Content,
  type Row,
} from './shared';
const labels: Record<string, string> = {
  private: 'Pribadi',
  archived: 'Arsip',
  pending: 'Menunggu tinjauan',
  published: 'Terbit',
  returned: 'Dikembalikan',
};
const actions: Record<string, string> = {
  approve: 'Setujui',
  return: 'Kembalikan',
  submit: 'Ajukan ke sekolah',
  archive: 'Arsipkan',
  restore: 'Pulihkan sebagai materi pribadi',
};
function History({ id }: { id: string }) {
  const list = useList<Row>(endpoint + '?history=' + id);
  return (
    <>
      <Notice {...list} />
      {list.rows.map((r) => (
        <details key={r.revision}>
          <summary>
            Versi {r.revision} · {labels[r.state]}
          </summary>
          <p className={s.body}>{reference(r.content)}</p>
        </details>
      ))}
    </>
  );
}
export function Library({
  admin = false,
  school = false,
  workspace = '',
}: {
  admin?: boolean;
  school?: boolean;
  workspace?: string;
}) {
  const list = useList<Row>(endpoint + '?archive=1&workspaceId=' + encodeURIComponent(workspace));
  const activeTerm = list.terms.find((t) => t.active);
  const [filters, setFilters] = useState<Content>({});
  const scope = workspace || list.workspace || '';
  const [preference, setPreference] = useState<string>();
  const [tab, setTab] = useState(admin ? 'all' : 'mine'),
    [q, search] = useState(''),
    [folder, filter] = useState('');
  const [current, pick] = useState<Row>(),
    [draft, edit] = useState<Content>(),
    [confirm, ask] = useState('');
  const [busy, lock] = useState(false),
    [error, fail] = useState(''),
    [message, say] = useState('');

  const tabs = admin
    ? {
        all: 'Semua',
        pending: 'Perlu ditinjau',
        published: 'Terbit',
        mine: 'Milik saya',
        archived: 'Arsip',
      }
    : {
        mine: 'Pribadi',
        ...(school ? { published: 'Dari sekolah' } : {}),
        stars: 'Favorit',
        archived: 'Arsip',
      };
  const rows = list.rows.filter((r) =>
    tab === 'archived'
      ? r.state === 'archived'
      : r.state !== 'archived' &&
        (tab === 'all' ||
          (tab === 'mine' ? r.mine : tab === 'stars' ? !!r.favorite : tab === r.state)),
  );
  const folders = Array.from(new Set(rows.map((r) => r.content.folder).filter(Boolean)));
  const shown = rows.filter(
    (r) =>
      Object.entries(filters).every(([k, v]) => !v || r.content[k] === v) &&
      (!folder || r.content.folder === folder) &&
      Object.values(r.content).join(' ').toLowerCase().includes(q.toLowerCase()),
  );
  function close() {
    if (!busy) {
      pick(undefined);
      edit(undefined);
      fail('');
      ask('');
    }
  }
  async function save(action: string) {
    lock(true);
    fail('');
    try {
      await api(endpoint, {
        action,
        workspaceId: scope,
        id: current?.id,
        revision: current?.revision,
        content: draft,
      });
      close();
      say(action === 'archive' ? 'Materi diarsipkan.' : 'Perubahan tersimpan.');
      list.reload();
      filter('');
      setFilters({});
      search('');
      setTab(admin ? 'all' : 'mine');
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const c = current?.content;
  return (
    <section className={s.root}>
      <div className={s.head}>
        <div>
          <h1>{admin ? 'Pustaka bersama' : 'Materi saya'}</h1>
          <p>
            {admin
              ? 'Tinjau usulan guru dan kelola bahan ajar bersama.'
              : 'Simpan bahan ajar untuk dipakai lagi saat membuat soal.'}
          </p>
        </div>
        <button
          className={s.primary}
          disabled={!scope || !!list.error}
          onClick={() =>
            edit({
              curriculum: list.curriculum || '',
              schoolYear: activeTerm?.schoolYear || '',
              semester: activeTerm?.semester || '',
            })
          }
        >
          <Icon name="add" />
          Tambah materi
        </button>
      </div>
      {admin && scope && (
        <details>
          <summary className="cursor-pointer font-semibold">
            Kurikulum sekolah · {list.curriculum || 'Belum diatur'}
          </summary>
          <form
            className={s.tools}
            onSubmit={async (e) => {
              e.preventDefault();
              lock(true);
              try {
                await api(endpoint, {
                  action: 'curriculum',
                  workspaceId: scope,
                  content: preference ?? list.curriculum ?? '',
                });
                setPreference(undefined);
                say('Kurikulum awal untuk materi baru diperbarui.');
                list.reload();
              } catch (e) {
                say((e as Error).message);
              } finally {
                lock(false);
              }
            }}
          >
            <label className={s.field}>
              Kurikulum awal untuk materi baru
              <input
                maxLength={120}
                value={preference ?? list.curriculum ?? ''}
                onChange={(e) => setPreference(e.target.value)}
              />
            </label>
            <button disabled={busy}>Simpan kurikulum</button>
          </form>
        </details>
      )}
      {admin && scope && <Terms scope={scope} terms={list.terms} reload={list.reload} />}
      <div className={s.tabs}>
        {Object.entries(tabs).map(([id, label]) => (
          <button
            key={id}
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              filter('');
              setFilters({});
            }}
          >
            {label}
            {id === 'pending' ? ' · ' + list.rows.filter((r) => r.state === 'pending').length : ''}
          </button>
        ))}
      </div>
      <div className={s.tools}>
        <input
          type="search"
          aria-label="Cari materi"
          placeholder="Cari judul, mapel, kelas, atau bab"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {folders.length > 0 && (
          <Select
            label="Folder"
            value={folder}
            options={[
              { id: '', label: 'Semua folder' },
              ...folders.map((id) => ({ id, label: id })),
            ]}
            change={filter}
          />
        )}
      </div>
      {rows.length > 0 && (
        <details className={s.organize}>
          <summary>Filter lanjutan · {shown.length} materi</summary>
          <div className={s.grid}>
            {Object.entries({
              curriculum: 'Kurikulum',
              grade: 'Kelas',
              subject: 'Mata pelajaran',
              schoolYear: 'Tahun ajaran',
              semester: 'Semester',
              chapter: 'Bab',
              subchapter: 'Subbab',
            }).map(([k, title]) => {
              const values = Array.from(
                new Set(rows.map((r) => r.content[k]).filter(Boolean)),
              ).sort();
              return values.length ? (
                <Select
                  key={k}
                  label={title}
                  options={[
                    { id: '', label: 'Semua' },
                    ...values.map((id) => ({
                      id,
                      label: k === 'semester' ? (id === '1' ? 'Ganjil' : 'Genap') : id,
                    })),
                  ]}
                  value={filters[k] || ''}
                  change={(v) => setFilters({ ...filters, [k]: v })}
                />
              ) : null;
            })}
          </div>
          <button
            onClick={() => {
              setFilters({});
              search('');
              filter('');
            }}
          >
            Atur ulang
          </button>
        </details>
      )}
      <div role="status">{message}</div>
      <Notice {...list} />
      {!list.loading &&
        !list.error &&
        (shown.length ? (
          <div key={tab} className={s.list}>
            {shown.map((r) => (
              <article key={r.id} className={s.row}>
                <button className={s.name} onClick={() => pick(r)}>
                  <Icon name={r.content.sourceId ? 'picture_as_pdf' : 'article'} />
                  <span>
                    <strong>{r.content.title}</strong>
                    <small>
                      {[
                        r.content.subject,
                        r.content.grade,
                        r.content.chapter,
                        r.content.folder,
                        r.uses ? r.uses + ' kali dipakai' : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </small>
                  </span>
                </button>
                <small className={s.tag}>{labels[r.state]}</small>
                {r.state === 'archived' && (
                  <button
                    onClick={() => {
                      pick(r);
                      ask('restore');
                    }}
                  >
                    Pulihkan
                  </button>
                )}
                {!admin && r.state !== 'archived' && (
                  <>
                    <button
                      aria-label={'Favorit ' + r.content.title}
                      aria-pressed={!!r.favorite}
                      onClick={() =>
                        api(endpoint, {
                          id: r.id,
                          workspaceId: scope,
                          action: r.favorite ? 'unstar' : 'star',
                        })
                          .then(list.reload)
                          .catch((e) => say(e.message))
                      }
                    >
                      <Icon name="star" />
                    </button>
                    <Link href={'/app/generate?material=' + r.id}>
                      Buat soal <Icon name="arrow_forward" />
                    </Link>
                  </>
                )}
                {admin && (
                  <button onClick={() => pick(r)}>
                    {r.state === 'pending' ? 'Tinjau' : 'Detail'}
                  </button>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className={s.empty}>
            <Icon name="auto_stories" />
            <h3>
              {q || folder
                ? 'Materi tidak ditemukan'
                : tab === 'pending'
                  ? 'Semua usulan sudah ditinjau'
                  : 'Belum ada materi'}
            </h3>
            <p>
              {q || folder
                ? 'Coba kata kunci lain.'
                : tab === 'stars'
                  ? 'Tandai materi dengan bintang.'
                  : tab === 'mine' || tab === 'all'
                    ? 'Mulai dengan teks atau unggah PDF pertama Anda.'
                    : 'Materi akan muncul di sini setelah tersedia.'}
            </p>
          </div>
        ))}
      {(draft || current) && (
        <Modal
          close={close}
          title={draft ? (current ? 'Edit materi' : 'Tambah materi') : c?.title || 'Detail'}
        >
          {draft ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void save(admin ? 'publish' : 'save');
              }}
            >
              <label className={s.field}>
                Judul materi
                <input
                  required
                  maxLength={200}
                  value={draft.title || ''}
                  onChange={(e) => edit({ ...draft, title: e.target.value })}
                />
              </label>
              <Fields data={draft} change={edit} />
              {draft.sourceId ? (
                <button type="button" onClick={() => edit({ ...draft, sourceId: '' })}>
                  Lepas PDF
                </button>
              ) : (
                <PrivatePdfSource
                  workspaceId={scope}
                  onSuccess={(sourceId) => edit((prev) => (prev ? { ...prev, sourceId } : prev))}
                />
              )}
              <p>
                {admin
                  ? 'Materi akan tersedia untuk guru di sekolah ini.'
                  : current?.state === 'published'
                    ? 'Perubahan akan menarik materi dari sekolah sampai disetujui kembali.'
                    : 'Isi teks atau unggah PDF. Materi tersimpan secara pribadi.'}
              </p>
              <button
                className={s.primary}
                disabled={busy || (!draft.text?.trim() && !draft.sourceId)}
              >
                {admin ? 'Terbitkan ke sekolah' : 'Simpan materi'}
              </button>
            </form>
          ) : (
            current &&
            c && (
              <>
                <p>
                  {[
                    c.grade,
                    c.subject,
                    c.curriculum,
                    c.schoolYear,
                    c.semester ? (c.semester === '1' ? 'Ganjil' : 'Genap') : '',
                    c.chapter,
                    c.subchapter,
                    labels[current.state],
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <p className={s.body}>
                  {[c.description, c.goal, c.text, c.reference].filter(Boolean).join('\n\n')}
                </p>
                {c.sourceId && (
                  <>
                    {current.state !== 'archived' && (
                      <>
                        <a
                          href={endpoint + '/' + current.id + '/pdf'}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buka PDF lengkap <Icon name="open_in_new" />
                        </a>
                        <iframe
                          title="Pratinjau materi PDF"
                          src={endpoint + '/' + current.id + '/pdf'}
                        />
                      </>
                    )}
                    <p className={s.body}>{current.preview || 'Cuplikan belum tersedia.'}</p>
                  </>
                )}
                {current.mine && (
                  <details>
                    <summary>Riwayat versi</summary>
                    <History id={current.id} />
                  </details>
                )}
                <div className={s.actions}>
                  {confirm ? (
                    <>
                      <p>
                        {actions[confirm]} “{c.title}”?{' '}
                        {confirm === 'submit'
                          ? 'Admin dapat meninjau isinya. Setelah disetujui, semua guru di sekolah dapat menggunakannya.'
                          : ''}
                      </p>
                      <button onClick={() => ask('')}>Batal</button>
                      <button disabled={busy} className={s.primary} onClick={() => save(confirm)}>
                        Konfirmasi
                      </button>
                    </>
                  ) : current.state === 'archived' ? (
                    <button onClick={() => ask('restore')}>Pulihkan</button>
                  ) : (
                    <>
                      {current.mine && (
                        <>
                          <button onClick={() => edit(c)}>Edit</button>
                          <button onClick={() => ask('archive')}>Arsipkan</button>
                        </>
                      )}
                      {(!c.sourceId || current.mine) && (
                        <button
                          onClick={() => {
                            pick(undefined);
                            edit({ ...c, title: 'Salinan ' + c.title });
                          }}
                        >
                          Duplikat
                        </button>
                      )}
                      {(admin
                        ? current.state === 'pending'
                          ? ['return', 'approve']
                          : current.state === 'published'
                            ? ['return']
                            : []
                        : school && current.mine && ['private', 'returned'].includes(current.state)
                          ? ['submit']
                          : []
                      ).map((a) => (
                        <button key={a} onClick={() => ask(a)}>
                          {actions[a]}
                        </button>
                      ))}
                    </>
                  )}
                </div>
              </>
            )
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
    </section>
  );
}
