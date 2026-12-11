import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockFetch, profile, sentInit, sentUrl } from '@/test/fixtures';
import { ProfileView } from './ProfileView';

describe('<ProfileView>', () => {
  it('shows roles, reels and credits, with credits linking to productions', () => {
    render(<ProfileView profile={profile()} viewer={null} onChange={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Juniper Ashby' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Roles' })).getByText('Actor')).toBeInTheDocument();
    const reel = screen.getByRole('link', { name: 'Showreel (drama)' });
    expect(reel).toHaveAttribute('href', 'https://example.com/reels/j');
    expect(reel).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByRole('link', { name: 'The Quiet Tenant of Unit 9' })).toHaveAttribute('href', '/productions/2');
    expect(screen.getByRole('link', { name: /Log in to follow/ })).toBeInTheDocument();
  });

  it('follows through the API and passes back the updated profile', async () => {
    const updated = profile({ isFollowing: true, followers: 3 });
    const fetch = mockFetch([200, updated]);
    const onChange = vi.fn();
    render(<ProfileView profile={profile()} viewer="mara-quill" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Follow' }));
    expect(sentUrl(fetch)).toBe('/api/profiles/juniper-ashby/follow');
    expect(sentInit(fetch).method).toBe('POST');
    expect(onChange).toHaveBeenCalledWith(updated);
    expect(screen.getByRole('link', { name: 'Message' })).toHaveAttribute('href', '/messages/juniper-ashby');
  });

  it('unfollows with DELETE when already following', async () => {
    const fetch = mockFetch([200, profile()]);
    render(<ProfileView profile={profile({ isFollowing: true })} viewer="mara-quill" onChange={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Unfollow' }));
    expect(sentInit(fetch).method).toBe('DELETE');
  });

  it('offers Edit instead of Follow on my own profile', () => {
    render(<ProfileView profile={profile()} viewer="juniper-ashby" onChange={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Follow' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Edit profile' })).toHaveAttribute('href', '/settings');
  });
});
