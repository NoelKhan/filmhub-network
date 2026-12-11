import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { card, mockFetch, sentBody, sentUrl } from '@/test/fixtures';
import { ConversationList } from './ConversationList';
import { MessageThread } from './MessageThread';

describe('<MessageThread>', () => {
  it('renders both sides and sends a reply', async () => {
    const reply = { id: 3, body: 'See you there', createdAt: '2026-12-07T09:00:00Z', fromMe: true, readAt: null };
    const fetch = mockFetch([201, reply]);
    const onSent = vi.fn();
    render(
      <MessageThread
        handle="teo-varga"
        name="Teo Varga"
        messages={[
          { id: 1, body: 'Camera test on the 14th?', createdAt: '2026-12-06T09:00:00Z', fromMe: true, readAt: null },
          { id: 2, body: 'Yes!', createdAt: '2026-12-06T10:00:00Z', fromMe: false, readAt: null },
        ]}
        onSent={onSent}
      />,
    );
    const list = screen.getByRole('list', { name: 'Conversation with Teo Varga' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    await userEvent.type(screen.getByLabelText('Message Teo Varga'), 'See you there');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(sentUrl(fetch)).toBe('/api/messages/teo-varga');
    expect(sentBody(fetch)).toEqual({ body: 'See you there' });
    expect(onSent).toHaveBeenCalledWith(reply);
  });
});

describe('<ConversationList>', () => {
  it('badges unread threads', () => {
    render(
      <ConversationList
        conversations={[
          {
            with: card({ handle: 'bea-montrose', name: 'Bea Montrose' }),
            lastMessage: { body: 'Recall Tuesday?', createdAt: '2026-12-07T09:00:00Z', fromMe: false },
            unread: 2,
          },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: /Bea Montrose/ })).toHaveAttribute('href', '/messages/bea-montrose');
    expect(screen.getByText('2 new')).toBeInTheDocument();
  });
  it('explains how to start when empty', () => {
    render(<ConversationList conversations={[]} />);
    expect(screen.getByText(/press Message/)).toBeInTheDocument();
  });
});
