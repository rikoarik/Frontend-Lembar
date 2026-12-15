'use client';
import { Structure, structure, chapterOptions, type NodeItem } from './Structure';
import { useState } from 'react';
import { Fields, Icon, Select, Notice, Modal, api, s, useList, type Content } from './shared';
type Option = { id: string; label: string; status?: string };
type Item = Option & {
  code?: string;
  outcomeId: string;
  details?: Content;
  status: string;
  revision: number;
  kind: string;
  sourceRights: string;
};
const base = '/v1/admin/catalog/';
const curricula = [
  'Merdeka · Fase A',
  'Merdeka · Fase B',
  'Merdeka · Fase C',
  'Merdeka · Fase D',
  'Merdeka · Fase E',
  'Merdeka · Fase F',
  'Kurikulum 2013',
].map((label, i) => ({ label, id: i === 6 ? 'k13' : 'kurmer-' + (i + 1) }));
export function Catalog({
  grades,
  grade,
  choose,
}: {
  grades: Option[];
  grade: string;
  choose: (id: string) => void;
}) {
  const [override, set] = useState('');
  const phase = grades.find((g) => g.id === grade)?.label.match(/Fase ([A-F])\b/)?.[1];
  const curriculum = override || (phase ? 'kurmer-' + ('ABCDEF'.indexOf(phase) + 1) : 'kurmer-1');
  return (
    <section className={s.root}>
      <div className={s.grid}>
        <Select label="Kurikulum" options={curricula} value={curriculum} change={set} />
        <Select
          label="Kelas"
          value={grade}
          options={grades}
          change={(v) => {
            set('');
            choose(v);
          }}
        />
      </div>
      {grades.find((g) => g.id === grade)?.status === 'archived' ? (
        <p>Aktifkan kelas untuk mengelola materi.</p>
      ) : grade ? (
        <Subjects key={grade + curriculum} grade={grade} curriculum={curriculum} />
      ) : (
        <p>Pilih kelas untuk mulai menambah materi.</p>
      )}
    </section>
  );
}
function Subjects({ grade, curriculum }: { grade: string; curriculum: string }) {
  const subjects = useList<Option>(base + 'subjects?gradeId=' + encodeURIComponent(grade));
  const [id, set] = useState('');
  const active = subjects.rows.filter((r) => r.status !== 'archived');
  const subject = id || active[0]?.id;
  return (
    <>
      <Notice {...subjects} />
      {subject ? (
        <>
          <Select label="Mata pelajaran" value={subject} options={active} change={set} />
          <Manager key={subject} grade={grade} subject={subject} curriculum={curriculum} />
        </>
      ) : (
        !subjects.loading && <p>Belum ada mapel untuk kelas ini.</p>
      )}
    </>
  );
}
async function parse(file: File) {
  if (file.size > 2000000) throw Error('Ukuran file maksimal 2 MB.');
  let rows: unknown[][];
  if (file.name.toLowerCase().endsWith('.xlsx'))
    rows = await (await import('read-excel-file/browser')).readSheet(file);
  else {
    const result = (await import('papaparse')).default.parse<string[]>(await file.text(), {
      skipEmptyLines: 'greedy',
    });
    if (result.errors.length) throw Error('CSV tidak valid. Periksa pemisah kolom.');
    rows = result.data;
  }
  const [header, ...items] = rows.map((r) => r.map((x) => String(x ?? '').trim()));
  if (
    header?.join(',').toLowerCase() !== 'kode,judul,bab,isi' ||
    !items.length ||
    items.length > 100 ||
    items.some((r) => !r[0] || !r[1] || r.length !== 4 || (r[3]?.length ?? 0) > 12000) ||
    new Set(items.map((r) => r[0])).size !== items.length
  )
    throw Error('Gunakan format contoh dengan 1–100 baris. Kode harus unik dan judul wajib diisi.');
  return items;
}
function Manager({
  grade,
  subject,
  curriculum,
}: {
  grade: string;
  subject: string;
  curriculum: string;
}) {
  const scope = [grade, subject, curriculum].join('|');
  const nodes = useList<NodeItem>(structure + '?scope=' + encodeURIComponent(scope));
  const cp = useList<NodeItem>(base + 'outcomes?subjectId=' + encodeURIComponent(subject));
  const list = useList<Item>(
    base +
      'materials?archive=1&' +
      new URLSearchParams({ gradeId: grade, subjectId: subject, curriculumVersionId: curriculum }),
  );
  const activeCP = cp.rows.filter((n) => !n.archived);
  const [chapter, filterChapter] = useState(''),
    [semester, filterSemester] = useState('');
  const [mode, open] = useState(''),
    [selected, pick] = useState<Item>(),
    [draft, edit] = useState<Content>({}),
    [details, change] = useState<Content>({}),
    [busy, lock] = useState(false),
    [error, fail] = useState(''),
    [msg, say] = useState(''),
    [q, search] = useState(''),
    [tab, setTab] = useState('all'),
    [batch, queue] = useState<string[][]>([]);
  function show(m: string, r?: Item) {
    pick(r);
    open(m);
    fail('');
    queue([]);
    change(r?.details || {});
    edit({
      code: r?.code || '',
      title: r?.label || '',
      kind: r?.code ? r.kind : 'lesson',
      sourceRights: r?.sourceRights || 'license:internal',
      outcomeId: r?.code ? r.outcomeId : activeCP[0]?.id || '',
    });
  }
  const found = list.rows.filter(
    (r) =>
      (!chapter || r.details?.chapterId === chapter) &&
      (!semester || r.details?.semester === semester) &&
      (tab === 'all'
        ? r.status !== 'archived'
        : tab === 'official'
          ? !r.code
          : r.code && r.status === tab) &&
      (r.label + ' ' + (r.code || '') + ' ' + (r.details?.chapter || ''))
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  async function save(publish: boolean) {
    lock(true);
    fail('');
    let done = 0;
    try {
      if (mode === 'restore') await api(structure, { scope, action: 'restore', id: selected?.id });
      else if (mode === 'cp')
        await api(base + 'outcomes', { subjectId: subject, code: draft.code, text: draft.title });
      else if (mode === 'archive')
        await api(base + 'materials/' + selected?.id, undefined, 'DELETE');
      else {
        const input =
          mode === 'batch'
            ? batch
            : [[draft.code, draft.title, details.chapter || '', details.text || '']];
        for (const [code, title, chapter, text] of input) {
          await api(base + 'materials', {
            ...draft,
            code,
            title,
            id: selected?.code ? selected.id : undefined,
            revision: selected?.revision,
            publish,
            details: {
              ...details,
              chapter,
              text,
              curriculum,
              catalogSubject: subject,
              catalogGrade: grade,
              publicCatalog: true,
            },
          });
          done++;
        }
      }
      say(
        mode === 'cp'
          ? 'Capaian ditambahkan.'
          : mode === 'restore'
            ? 'Materi dipulihkan ke draf.'
            : mode === 'archive'
              ? 'Materi diarsipkan.'
              : done + ' materi ' + (publish ? 'diterbitkan.' : 'disimpan sebagai draf.'),
      );
      show('');
      setTab('all');
      search('');
      cp.reload();
      list.reload();
    } catch (e) {
      if (done) {
        queue(batch.slice(done));
        list.reload();
      }
      fail((done ? done + ' draf tersimpan. ' : '') + (e as Error).message);
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <Structure
        scope={scope}
        items={nodes.rows}
        materials={list.rows.filter((r) => r.code && r.status !== 'archived')}
        cp={cp.rows}
        reload={() => {
          nodes.reload();
          cp.reload();
          list.reload();
          filterChapter('');
        }}
      />
      <Notice {...nodes} />
      <div className={s.tools}>
        <button onClick={() => show('cp')}>+ Tambah CP</button>
        <button disabled={!activeCP.length} onClick={() => show('batch')}>
          <Icon name="upload_file" />
          Impor
        </button>
        <button className={s.primary} disabled={!activeCP.length} onClick={() => show('edit')}>
          <Icon name="add" />
          Tambah materi
        </button>
      </div>
      <Notice {...cp} />
      {!cp.loading && !cp.error && !activeCP.length && (
        <p>Tambahkan Capaian Pembelajaran (CP) pertama untuk mapel ini.</p>
      )}
      <div className={s.tabs}>
        {Object.entries({
          all: 'Semua',
          draft: 'Draf',
          archived: 'Arsip',
          active: 'Terbit',
          official: 'Referensi resmi',
        }).map(([k, v]) => (
          <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
            {v}
          </button>
        ))}
      </div>
      <div className={s.grid}>
        <Select
          label="Filter bab"
          value={chapter}
          options={[{ id: '', label: 'Semua bab' }, ...nodes.rows.filter((n) => !n.parent)]}
          change={filterChapter}
        />
        <Select
          label="Filter semester"
          value={semester}
          options={[
            { id: '', label: 'Semua semester' },
            { id: '1', label: 'Ganjil' },
            { id: '2', label: 'Genap' },
          ]}
          change={filterSemester}
        />
      </div>
      <input
        type="search"
        placeholder="Cari judul, kode, atau bab"
        aria-label="Cari materi"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div role="status">{msg}</div>
      <Notice {...list} />
      {!list.loading && !list.error && (
        <div key={tab} className={s.list}>
          {!found.length && <p className={s.empty}>Tidak ada materi dalam pilihan ini.</p>}
          {found.map((r) => (
            <article key={r.id} className={s.row}>
              <button
                className={s.name}
                onClick={() => show(r.status === 'archived' ? 'restore' : 'edit', r)}
              >
                <Icon name={r.code ? 'article' : 'menu_book'} />
                <span>
                  <strong>{r.label}</strong>
                  <small>
                    {[
                      r.code,
                      r.details?.chapter,
                      r.code
                        ? r.status === 'draft'
                          ? 'Draf'
                          : r.status === 'archived'
                            ? 'Arsip'
                            : 'Terbit'
                        : 'Referensi resmi',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </small>
                </span>
              </button>
              {r.status === 'archived' ? (
                <button onClick={() => show('restore', r)}>Pulihkan</button>
              ) : r.code ? (
                <button onClick={() => show('archive', r)}>Arsipkan</button>
              ) : (
                <button
                  disabled={!activeCP.length}
                  onClick={() => show(r.status === 'archived' ? 'restore' : 'edit', r)}
                >
                  Salin
                </button>
              )}
            </article>
          ))}
        </div>
      )}
      {mode && (
        <Modal
          title={
            mode === 'archive'
              ? 'Arsipkan materi?'
              : mode === 'restore'
                ? 'Pulihkan sebagai draf?'
                : mode === 'cp'
                  ? 'Tambah capaian pembelajaran'
                  : mode === 'batch'
                    ? 'Impor materi'
                    : selected?.code
                      ? 'Edit materi'
                      : 'Tambah materi'
          }
          close={() => {
            if (!busy) show('');
          }}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void save(
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'publish',
              );
            }}
          >
            {mode === 'restore' ? (
              <p>{selected?.label}</p>
            ) : mode === 'archive' ? (
              <p>{selected?.label} akan dihapus dari pilihan guru.</p>
            ) : (
              <>
                {mode !== 'cp' && (
                  <Select
                    label="Capaian pembelajaran"
                    options={activeCP}
                    disabled={!!selected?.code}
                    value={draft.outcomeId}
                    change={(outcomeId) => edit({ ...draft, outcomeId })}
                  />
                )}
                {mode === 'batch' ? (
                  <>
                    <a
                      download="materi.csv"
                      href="data:text/csv;charset=utf-8,kode,judul,bab,isi%0AM01,Pecahan,Bab%201,Mengenal%20pecahan"
                    >
                      Unduh contoh CSV
                    </a>
                    <p>
                      Gunakan kolom kode, judul, bab, isi. Semua baris akan disimpan sebagai draf
                      internal pada CP terpilih.
                    </p>
                    <input
                      type="file"
                      accept=".csv,.xlsx"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        queue([]);
                        fail('');
                        if (f) {
                          lock(true);
                          try {
                            queue(await parse(f));
                          } catch (e) {
                            fail((e as Error).message);
                          } finally {
                            lock(false);
                          }
                        }
                      }}
                    />
                    <p>{batch.length} baris siap diimpor</p>
                    {batch.slice(0, 4).map((r) => (
                      <p key={r[0]}>
                        {r[0]} · {r[1]}
                      </p>
                    ))}
                  </>
                ) : (
                  <>
                    <label className={s.field}>
                      Kode
                      <input
                        required
                        value={draft.code}
                        onChange={(e) => edit({ ...draft, code: e.target.value })}
                      />
                    </label>
                    <label className={s.field}>
                      {mode === 'cp' ? 'Capaian pembelajaran' : 'Judul materi'}
                      <textarea
                        required
                        value={draft.title}
                        onChange={(e) => edit({ ...draft, title: e.target.value })}
                      />
                    </label>
                    {mode === 'edit' && (
                      <>
                        <div className={s.grid}>
                          <Select
                            label="Jenis"
                            options={[
                              'lesson',
                              'exercise',
                              'reading',
                              'video',
                              'assessment',
                              'reference',
                            ].map((id, i) => ({
                              id,
                              label: [
                                'Pelajaran',
                                'Latihan',
                                'Bacaan',
                                'Video',
                                'Asesmen',
                                'Referensi',
                              ][i],
                            }))}
                            value={draft.kind}
                            change={(kind) => edit({ ...draft, kind })}
                          />
                          <Select
                            label="Lisensi"
                            options={[
                              'internal',
                              'cc-by',
                              'cc-by-sa',
                              'cc-by-nc',
                              'cc-by-nd',
                              'unknown',
                            ].map((id) => ({
                              id: 'license:' + id,
                              label: id === 'unknown' ? 'Belum diketahui' : id.toUpperCase(),
                            }))}
                            value={draft.sourceRights}
                            change={(sourceRights) => edit({ ...draft, sourceRights })}
                          />
                        </div>
                        <div className={s.grid}>
                          <Select
                            label="Bab"
                            value={details.chapterId || ''}
                            options={chapterOptions(nodes.rows)}
                            change={(chapterId) =>
                              change({
                                ...details,
                                chapterId,
                                chapter: nodes.rows.find((n) => n.id === chapterId)?.label || '',
                                subchapterId: '',
                                subchapter: '',
                              })
                            }
                          />
                          <Select
                            label="Subbab"
                            disabled={!details.chapterId}
                            value={details.subchapterId || ''}
                            options={
                              details.chapterId
                                ? chapterOptions(nodes.rows, details.chapterId)
                                : [{ id: '', label: 'Pilih bab dulu' }]
                            }
                            change={(subchapterId) =>
                              change({
                                ...details,
                                subchapterId,
                                subchapter:
                                  nodes.rows.find((n) => n.id === subchapterId)?.label || '',
                              })
                            }
                          />
                        </div>
                        <Fields data={details} change={change} ops />
                        <p>
                          Materi yang diterbitkan tersedia untuk semua ruang kerja. Menyimpan draf
                          menarik versi aktif dari katalog.
                        </p>
                      </>
                    )}
                  </>
                )}
              </>
            )}
            <div className={s.actions}>
              <button
                disabled={
                  busy ||
                  (mode === 'batch' && !batch.length) ||
                  (mode === 'edit' && !draft.outcomeId)
                }
              >
                {mode === 'restore'
                  ? 'Pulihkan'
                  : mode === 'archive'
                    ? 'Arsipkan'
                    : mode === 'cp'
                      ? 'Simpan CP'
                      : 'Simpan draf'}
              </button>
              {mode === 'edit' && (
                <button value="publish" className={s.primary} disabled={busy || !draft.outcomeId}>
                  Terbitkan
                </button>
              )}
            </div>
            {error && <p role="alert">{error}</p>}
          </form>
        </Modal>
      )}
    </>
  );
}
