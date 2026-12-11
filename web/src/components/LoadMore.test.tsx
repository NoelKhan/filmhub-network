import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { usePaged } from '@/lib/usePaged';
import { mockFetch, sentUrl } from '@/test/fixtures';
import { LoadMore } from './LoadMore';

describe('<LoadMore>', () => {
  it('renders nothing on the last page', () => {
    const { container } = render(<LoadMore next={null} onMore={async () => {}} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('loads the next page, disabled while it is loading', async () => {
    let finish = () => {};
    const onMore = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    render(<LoadMore next="abc" onMore={onMore} />);
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(onMore).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Loading…' })).toBeDisabled();
    await act(async () => finish());
    expect(screen.getByRole('button', { name: 'Load more' })).toBeEnabled();
  });

  it('shows why a page failed to load', async () => {
    render(<LoadMore next="abc" onMore={() => Promise.reject(new Error('cursor is not valid'))} />);
    await userEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('cursor is not valid');
  });
});

describe('usePaged', () => {
  it('appends the next page using the cursor, keeping the filters', async () => {
    const fetch = mockFetch(
      [200, { profiles: [{ id: 1 }, { id: 2 }], next: 'WyJCIiwyXQ' }],
      [200, { profiles: [{ id: 3 }], next: null }],
    );
    const { result } = renderHook(() => usePaged<{ id: number }>('/api/profiles?kind=crew', 'profiles'));
    await waitFor(() => expect(result.current.items).toHaveLength(2));
    expect(result.current.next).toBe('WyJCIiwyXQ');
    await act(() => result.current.more());
    expect(sentUrl(fetch, 1)).toBe('/api/profiles?kind=crew&cursor=WyJCIiwyXQ');
    expect(result.current.items?.map((p) => p.id)).toEqual([1, 2, 3]);
    expect(result.current.next).toBeNull();
  });

  it('starts with ? when the path has no query', async () => {
    const fetch = mockFetch(
      [200, { productions: [{ id: 9 }], next: 'WzldIA' }],
      [200, { productions: [], next: null }],
    );
    const { result } = renderHook(() => usePaged<{ id: number }>('/api/productions', 'productions'));
    await waitFor(() => expect(result.current.next).toBe('WzldIA'));
    await act(() => result.current.more());
    expect(sentUrl(fetch, 1)).toBe('/api/productions?cursor=WzldIA');
  });
});
