import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  AdminDataTable,
  AdminSelect,
  AdminConfirmModal,
  AdminFilterChip,
  AdminShell,
} from '../AdminChrome';
import { AdminPanelProvider } from '../adminPanelState';

vi.mock('next/navigation', () => ({
  usePathname: () => '/school',
  useRouter: () => ({ push: vi.fn() }),
}));

describe('admin accessibility basics', () => {
  it('keeps the sidebar navigation scrollable and clear of the profile panel', () => {
    render(
      <AdminPanelProvider panelId="shell-test">
        <AdminShell
          brand="lembar school"
          title="Audit"
          nav={[
            { href: '/school', labelKey: 'nav.ringkasan' },
            { href: '/school/audit', labelKey: 'nav.audit' },
          ]}
        >
          Konten
        </AdminShell>
      </AdminPanelProvider>,
    );
    const nav = screen.getByRole('navigation', { name: 'Navigasi panel' });
    expect(nav).toHaveClass('overflow-y-auto', 'pb-6');
  });
  it('exposes filter selection with aria-pressed', () => {
    render(<AdminFilterChip active>Aktif</AdminFilterChip>);
    expect(screen.getByRole('button', { name: 'Aktif' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('focuses the modal cancel action and closes on Escape', async () => {
    const onCancel = vi.fn();
    render(
      <AdminConfirmModal open description="Konfirmasi" onCancel={onCancel} onConfirm={vi.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Batal' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledOnce();
  });
});

it('keeps labels on responsive table cells and supports selecting all visible rows', async () => {
  const select = vi.fn();
  render(
    <AdminDataTable
      rows={[{ id: 'a' }, { id: 'b' }]}
      columns={[{ key: 'name', header: 'Nama', render: (row) => row.id }]}
      selectable
      onToggleAll={select}
    />,
  );
  expect(screen.getByText('a')).toHaveAttribute('data-label', 'Nama');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Pilih semua baris' }));
  expect(select).toHaveBeenCalledWith(['a', 'b']);
});
it('lets an admin select a filter using the keyboard', async () => {
  const change = vi.fn();
  render(
    <AdminSelect
      value="all"
      options={[
        { value: 'all', label: 'Semua' },
        { value: 'teacher', label: 'Guru' },
      ]}
      onChange={change}
    />,
  );
  const button = screen.getByRole('combobox');
  await userEvent.click(button);
  await userEvent.keyboard('{End}{Enter}');
  expect(change).toHaveBeenCalledWith('teacher');
  expect(button).toHaveFocus();
});
