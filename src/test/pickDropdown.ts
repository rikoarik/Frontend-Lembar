import { screen, waitFor } from '@testing-library/react';
import type userEvent from '@testing-library/user-event';

export async function pickDropdown(
  user: ReturnType<typeof userEvent.setup>,
  trigger: HTMLElement,
  value: string,
) {
  await user.click(trigger);
  const choice = await waitFor(() => {
    const item = screen
      .getAllByRole('option')
      .find((o) => o.dataset.value === value || o.textContent === value);
    if (!item) throw new Error('Missing option ' + value);
    return item;
  });
  await user.click(choice);
}
