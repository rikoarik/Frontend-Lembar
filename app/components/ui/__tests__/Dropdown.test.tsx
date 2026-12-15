import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dropdown } from '../Dropdown';
const options = [
  { value: 'id', label: 'Indonesia' },
  { value: 'my', label: 'Malaysia' },
  { value: 'sg', label: 'Singapura' },
];
function Example() {
  const [value, change] = useState('id');
  return (
    <>
      <label htmlFor="country">Negara</label>
      <Dropdown value={value} options={options} id="country" onValueChange={change} />
      <button type="button">Next</button>
    </>
  );
}
describe('Dropdown', () => {
  it('uses a custom keyboard listbox, commits once and keeps focus', async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(document.querySelector('select')).toBeNull();
    const field = screen.getByRole('combobox', { name: 'Negara' });
    await user.tab();
    await user.keyboard('{Enter}{ArrowDown}');
    expect(field).toHaveValue('id');
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Indonesia');
    await user.keyboard('{Enter}');
    expect(field).toHaveValue('my');
    expect(field).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    await user.keyboard('{Home}{End}{Escape}');
    expect(field).toHaveValue('my');
    await user.keyboard('sin{Enter}');
    expect(field).toHaveValue('sg');
  });
  it('dismisses when focus moves or an outside pointer is pressed', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const field = screen.getByRole('combobox');
    await user.click(field);
    await user.tab();
    expect(field).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('button')).toHaveFocus();
    await user.click(field);
    await user.click(document.body);
    expect(field).toHaveAttribute('aria-expanded', 'false');
  });
  it('does not open when disabled', async () => {
    const change = vi.fn();
    render(
      <Dropdown disabled aria-label="Test" value="id" options={options} onValueChange={change} />,
    );
    await userEvent.setup().click(screen.getByRole('combobox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(change).not.toHaveBeenCalled();
  });
});
