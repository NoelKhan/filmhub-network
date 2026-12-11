import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Application } from '@/lib/types';
import { card, mockFetch, sentBody, sentInit, sentUrl } from '@/test/fixtures';
import { ApplicationsList } from './ApplicationsList';
import { ApplyForm } from './ApplyForm';

describe('<ApplyForm>', () => {
  it('sends the note and reel link, prefilled from my profile', async () => {
    const fetch = mockFetch([201, { id: 7, status: 'submitted' }]);
    const onApplied = vi.fn();
    render(<ApplyForm callId={1} defaultReel="https://example.com/r" onApplied={onApplied} />);
    await userEvent.type(screen.getByLabelText('Note to the casting team'), 'Free all March.');
    await userEvent.click(screen.getByRole('button', { name: 'Send application' }));
    expect(sentUrl(fetch)).toBe('/api/casting/1/applications');
    expect(sentBody(fetch)).toEqual({ note: 'Free all March.', reelUrl: 'https://example.com/r' });
    expect(onApplied).toHaveBeenCalledWith({ id: 7, status: 'submitted' });
  });

  it('shows why an application was refused', async () => {
    mockFetch([409, { message: 'You already applied to this call' }]);
    render(<ApplyForm callId={1} onApplied={() => {}} />);
    await userEvent.type(screen.getByLabelText('Note to the casting team'), 'again');
    await userEvent.click(screen.getByRole('button', { name: 'Send application' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('already applied');
  });
});

describe('<ApplicationsList>', () => {
  const apps: Application[] = [
    { id: 4, note: 'Hi', reelUrl: '', status: 'submitted', createdAt: '2026-12-01T00:00:00Z', applicant: card() },
  ];
  it('shortlists an applicant', async () => {
    const fetch = mockFetch([200, { id: 4, status: 'shortlisted' }]);
    const onChange = vi.fn();
    render(<ApplicationsList applications={apps} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Shortlist Juniper Ashby' }));
    expect(sentUrl(fetch)).toBe('/api/applications/4');
    expect(sentInit(fetch).method).toBe('PATCH');
    expect(sentBody(fetch)).toEqual({ status: 'shortlisted' });
    expect(onChange).toHaveBeenCalledWith(4, 'shortlisted');
  });
  it('disables the button for the current status', () => {
    render(<ApplicationsList applications={[{ ...apps[0], status: 'declined' }]} onChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Decline Juniper Ashby' })).toBeDisabled();
  });
});
