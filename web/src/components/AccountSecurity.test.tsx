import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockFetch, profile, sentBody, sentInit, sentUrl } from '@/test/fixtures';
import { LogoutEverywhere, PasswordForm } from './AccountSecurity';

async function fill(current: string, next: string, repeat = next) {
  await userEvent.type(screen.getByLabelText('Current password'), current);
  await userEvent.type(screen.getByLabelText('New password'), next);
  await userEvent.type(screen.getByLabelText('Repeat new password'), repeat);
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
}

describe('<PasswordForm>', () => {
  it('sends both passwords and hands back the fresh token', async () => {
    const user = profile();
    const fetch = mockFetch([200, { token: 'fresh', user }]);
    const onChanged = vi.fn();
    render(<PasswordForm onChanged={onChanged} />);
    await fill('old-password', 'new-password');
    expect(sentUrl(fetch)).toBe('/api/auth/password');
    expect(sentBody(fetch)).toEqual({ currentPassword: 'old-password', newPassword: 'new-password' });
    expect(await screen.findByRole('status')).toHaveTextContent('Password changed');
    expect(onChanged).toHaveBeenCalledWith('fresh', user);
  });

  it('checks the repeat before calling the API', async () => {
    const fetch = mockFetch();
    const onChanged = vi.fn();
    render(<PasswordForm onChanged={onChanged} />);
    await fill('old-password', 'new-password', 'new-passwork');
    expect(await screen.findByRole('alert')).toHaveTextContent('do not match');
    expect(fetch).not.toHaveBeenCalled();
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('shows a wrong current password from the API', async () => {
    mockFetch([401, { error: 'bad_credentials', message: 'Email or password is wrong' }]);
    const onChanged = vi.fn();
    render(<PasswordForm onChanged={onChanged} />);
    await fill('not-it-at-all', 'new-password');
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is wrong');
    expect(onChanged).not.toHaveBeenCalled();
  });
});

describe('<LogoutEverywhere>', () => {
  it('posts to logout-all and then signs this browser out', async () => {
    const fetch = mockFetch([204, null]);
    const onDone = vi.fn();
    render(<LogoutEverywhere onDone={onDone} />);
    await userEvent.click(screen.getByRole('button', { name: 'Log out everywhere' }));
    expect(sentUrl(fetch)).toBe('/api/auth/logout-all');
    expect(sentInit(fetch).method).toBe('POST');
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('keeps the session and shows the error if the API refuses', async () => {
    mockFetch([401, { error: 'unauthorized', message: 'Log in first' }]);
    const onDone = vi.fn();
    render(<LogoutEverywhere onDone={onDone} />);
    await userEvent.click(screen.getByRole('button', { name: 'Log out everywhere' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Log in first');
    expect(onDone).not.toHaveBeenCalled();
  });
});
