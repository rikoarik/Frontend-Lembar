'use client';
import { useState } from 'react';
import { api, endpoint, Select, s, type Term } from './shared';
export function Terms({
  scope,
  terms,
  reload,
}: {
  scope: string;
  terms: Term[];
  reload: () => void;
}) {
  const [year, setYear] = useState(''),
    [semester, set] = useState('1'),
    [error, fail] = useState(''),
    [busy, lock] = useState(false);
  async function update(schoolYear: string, semester: string, id?: string) {
    lock(true);
    fail('');
    try {
      await api(endpoint, {
        workspaceId: scope,
        action: id ? 'remove-term' : 'term',
        content: { schoolYear, semester },
        id,
      });
      reload();
      setYear('');
    } catch (e) {
      fail((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const label = (t: Term) => t.schoolYear + ' · ' + (t.semester === '1' ? 'Ganjil' : 'Genap');
  const active = terms.find((t) => t.active);
  return (
    <details className={s.organize}>
      <summary>Tahun ajaran · {active ? label(active) : 'Belum diatur'}</summary>
      <p>Semester aktif digunakan untuk materi baru. Materi sebelumnya tetap tersimpan.</p>
      <form
        className={s.tools}
        onSubmit={(e) => {
          e.preventDefault();
          void update(year, semester);
        }}
      >
        <label className={s.field}>
          Tahun ajaran
          <input
            placeholder="2026/2027"
            value={year}
            required
            maxLength={9}
            onChange={(e) => setYear(e.target.value)}
          />
        </label>
        <Select
          label="Semester aktif"
          value={semester}
          options={[
            { id: '1', label: 'Ganjil' },
            { id: '2', label: 'Genap' },
          ]}
          change={set}
        />
        <button className={s.primary} disabled={busy}>
          Simpan dan aktifkan
        </button>
      </form>
      {terms.map((t) => (
        <div className={s.row} key={t.id}>
          <strong>{label(t)}</strong>
          {t.active ? (
            <span className={s.tag}>Aktif</span>
          ) : (
            <>
              <button disabled={busy} onClick={() => update(t.schoolYear, t.semester)}>
                Aktifkan
              </button>
              <button disabled={busy} onClick={() => update(t.schoolYear, t.semester, t.id)}>
                Hapus
              </button>
            </>
          )}
        </div>
      ))}
      {error && <p role="alert">{error}</p>}
    </details>
  );
}
