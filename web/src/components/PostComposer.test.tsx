import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { card, mockFetch, sentBody } from '@/test/fixtures';
import { PostComposer } from './PostComposer';
import { PostList } from './PostList';

describe('<PostComposer>', () => {
  it('is disabled until there is text, then posts and clears', async () => {
    const post = { id: 9, body: 'Wrap party Friday', createdAt: '2026-12-07T09:00:00Z', author: card() };
    const fetch = mockFetch([201, post]);
    const onPosted = vi.fn();
    render(<PostComposer onPosted={onPosted} />);
    const button = screen.getByRole('button', { name: 'Post' });
    expect(button).toBeDisabled();
    const box = screen.getByLabelText('Share an update');
    await userEvent.type(box, 'Wrap party Friday');
    await userEvent.click(button);
    expect(sentBody(fetch)).toEqual({ body: 'Wrap party Friday' });
    expect(onPosted).toHaveBeenCalledWith(post);
    expect(box).toHaveValue('');
  });
});

describe('<PostList>', () => {
  it('shows the empty message', () => {
    render(<PostList posts={[]} empty="Nothing here yet." />);
    expect(screen.getByText('Nothing here yet.')).toBeInTheDocument();
  });
  it('links each post to its author', () => {
    render(<PostList posts={[{ id: 1, body: 'Hello', createdAt: '2026-12-07T09:00:00Z', author: card() }]} empty="" />);
    expect(screen.getByRole('link', { name: 'Juniper Ashby' })).toHaveAttribute('href', '/people/juniper-ashby');
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
