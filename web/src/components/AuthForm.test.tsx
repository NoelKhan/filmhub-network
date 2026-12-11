import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockFetch, profile, sentBody, sentUrl } from '@/test/fixtures';
import { AuthForm } from './AuthForm';

describe('<AuthForm>', () => {
  it('signs up with every field and hands back the session', async () => {
    const user = profile({ handle: 'wren-ellery', name: 'Wren Ellery' });
    const fetch = mockFetch([201, { token: 't', user }]);
    const onDone = vi.fn();
    render(<AuthForm mode="signup" onDone={onDone} />);
    await userEvent.type(screen.getByLabelText('Name'), 'Wren Ellery');
    await userEvent.type(screen.getByLabelText('Handle'), 'wren-ellery');
    await userEvent.click(screen.getByLabelText(/behind the camera/));
    await userEvent.type(screen.getByLabelText('Email'), 'wren@filmhub.test');
    await userEvent.type(screen.getByLabelText('Password'), 'a-long-password');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(sentUrl(fetch)).toBe('/api/auth/signup');
    expect(sentBody(fetch)).toEqual({
      name: 'Wren Ellery',
      handle: 'wren-ellery',
      kind: 'crew',
      headline: '',
      email: 'wren@filmhub.test',
      password: 'a-long-password',
    });
    expect(onDone).toHaveBeenCalledWith('t', user);
  });

  it('shows the API error and stays put', async () => {
    mockFetch([401, { error: 'bad_credentials', message: 'Email or password is wrong' }]);
    const onDone = vi.fn();
    render(<AuthForm mode="login" onDone={onDone} />);
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Email'), 'x@filmhub.test');
    await userEvent.type(screen.getByLabelText('Password'), 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is wrong');
    expect(onDone).not.toHaveBeenCalled();
  });
});
