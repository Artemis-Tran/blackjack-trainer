import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { App } from './App';

describe('Blackjack Trainer', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '#/practice/scenario';
  });

  it('grades one Scenario Practice action and requires explicit continuation', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByRole('heading', { name: 'Scenario Practice' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Hit\b/ }));

    expect(screen.getByRole('status')).toHaveTextContent(/Correct|Correction/);
    expect(screen.getByRole('button', { name: /Continue/ })).toBeEnabled();
  });

  it('navigates between both practice modes and Training Progress', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      await screen.findByRole('link', { name: 'Chart Practice' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Chart Practice' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Training Progress' }));
    expect(
      await screen.findByRole('heading', { name: 'Training Progress' }),
    ).toBeInTheDocument();
  });

  it('supports mnemonic action selection and Enter continuation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('heading', { name: 'Scenario Practice' });
    await user.keyboard('h');
    expect(screen.getByRole('status')).toHaveTextContent(/Correct|Correction/);

    await user.keyboard('{Enter}');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('stages Table Rules, cancels safely, and restores dialog focus', async () => {
    const user = userEvent.setup();
    render(<App />);
    const changeRules = await screen.findByRole('button', {
      name: 'Change Table Rules',
    });

    await user.click(changeRules);
    const surrender = screen.getByRole('checkbox', { name: 'Late surrender' });
    expect(
      screen.getByRole('checkbox', { name: /Dealer hits soft 17/ }),
    ).toHaveFocus();
    await user.click(surrender);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(changeRules).toHaveFocus());

    await user.click(changeRules);
    expect(
      screen.getByRole('checkbox', { name: 'Late surrender' }),
    ).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: 'Late surrender' }));
    await user.click(screen.getByRole('button', { name: 'Apply Table Rules' }));
    expect(
      screen.queryByRole('button', { name: /^Surrender\b/ }),
    ).not.toBeInTheDocument();
  });
});
