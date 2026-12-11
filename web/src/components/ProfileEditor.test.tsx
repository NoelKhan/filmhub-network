import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockFetch, profile, sentBody } from '@/test/fixtures';
import { ProfileEditor } from './ProfileEditor';

describe('<ProfileEditor>', () => {
  it('turns the roles and reels text into lists', async () => {
    const fetch = mockFetch([200, profile()]);
    const onSaved = vi.fn();
    render(<ProfileEditor profile={profile({ reels: [] })} onSaved={onSaved} />);
    const roles = screen.getByLabelText(/^Roles/);
    await userEvent.clear(roles);
    await userEvent.type(roles, 'Actor, Voice Actor, ');
    await userEvent.type(
      screen.getByLabelText(/^Reels/),
      'Drama reel | https://example.com/a{enter}https://example.com/b',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    const body = sentBody(fetch);
    expect(body.roles).toEqual(['Actor', 'Voice Actor']);
    expect(body.reels).toEqual([
      { title: 'Drama reel', url: 'https://example.com/a' },
      { title: 'Reel', url: 'https://example.com/b' },
    ]);
    expect(await screen.findByRole('status')).toHaveTextContent('Saved.');
    expect(onSaved).toHaveBeenCalled();
  });

  it('shows validation errors from the API', async () => {
    mockFetch([400, { message: 'reels[0].url must start with http:// or https://' }]);
    render(<ProfileEditor profile={profile()} onSaved={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('must start with http');
  });
});
