import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App';

describe('Blackjack Trainer', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '#/practice/scenario';
  });

  afterEach(() => vi.restoreAllMocks());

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

  it('counts rapid repeated input only once', async () => {
    render(<App />);
    const action = await screen.findByRole('button', { name: /^Hit\b/ });

    fireEvent.click(action);
    fireEvent.click(action);
    await userEvent.click(
      screen.getByRole('link', { name: 'Training Progress' }),
    );

    const scenarioPanel = screen
      .getByRole('heading', { name: 'Scenario Practice' })
      .closest('section')!;
    expect(
      within(scenarioPanel).getByRole('row', {
        name: /Overall 1 (0|100)%/,
      }),
    ).toBeInTheDocument();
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

  it('shows S17 and H17 reference charts from current Table Rules', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      await screen.findByRole('link', { name: 'Reference Chart' }),
    );
    expect(
      await screen.findByRole('heading', { name: 'Reference Chart' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('cell', {
        name: 'Soft 18 against dealer 2: Stand',
      }),
    ).toHaveTextContent('S');

    await user.click(screen.getByRole('radio', { name: 'H17' }));
    expect(
      screen.getByRole('cell', {
        name: 'Soft 18 against dealer 2: Double, otherwise stand',
      }),
    ).toHaveTextContent('D/S');
  });

  it('supports numeric action selection and Enter continuation', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('heading', { name: 'Scenario Practice' });
    await user.keyboard('1');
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

  it('starts a fresh Scenario Run when unchanged Table Rules are applied', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: /^Hit\b/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Correct');
    expect(
      within(screen.getByRole('complementary', { name: 'Scenario progress' }))
        .getByText('Streak')
        .closest('div'),
    ).toHaveTextContent('1');

    await user.click(
      screen.getByRole('button', { name: 'Change Table Rules' }),
    );
    await user.click(screen.getByRole('button', { name: 'Apply Table Rules' }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('complementary', { name: 'Scenario progress' }))
        .getByText('Streak')
        .closest('div'),
    ).toHaveTextContent('0');
  });
});
