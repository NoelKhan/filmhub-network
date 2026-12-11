import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { mockFetch, sentInit, sentUrl } from '@/test/fixtures';
import { CastingFilters, filtersFromParams, filtersToQuery, type CastingFilterValue } from './CastingFilters';
import { SaveToggle } from './SaveToggle';

const none: CastingFilterValue = { location: '', format: '', closingWithin: '', saved: false };

describe('casting filter URLs', () => {
  it('round-trips the filters through the query string', () => {
    const f = { location: 'Sydney', format: 'feature', closingWithin: '30', saved: true };
    expect(filtersToQuery(f)).toBe('location=Sydney&format=feature&closingWithin=30&saved=1');
    expect(filtersFromParams(new URLSearchParams(filtersToQuery(f)))).toEqual(f);
    expect(filtersToQuery(none)).toBe('');
  });

  it('drops values the API would refuse, so a bad link still loads', () => {
    expect(filtersFromParams(new URLSearchParams('format=podcast&closingWithin=365&location=Hobart'))).toEqual({
      ...none,
      location: 'Hobart',
    });
  });
});

describe('<CastingFilters>', () => {
  it('reports each change', async () => {
    const onChange = vi.fn();
    render(<CastingFilters value={none} onChange={onChange} signedIn />);
    await userEvent.selectOptions(screen.getByLabelText('Format'), 'series');
    expect(onChange).toHaveBeenLastCalledWith({ ...none, format: 'series' });
    await userEvent.selectOptions(screen.getByLabelText('Closes within'), '14 days');
    expect(onChange).toHaveBeenLastCalledWith({ ...none, closingWithin: '14' });
    await userEvent.type(screen.getByLabelText('Location'), 'M');
    expect(onChange).toHaveBeenLastCalledWith({ ...none, location: 'M' });
    await userEvent.click(screen.getByLabelText('Saved only'));
    expect(onChange).toHaveBeenLastCalledWith({ ...none, saved: true });
  });

  it('clears all filters, and hides "Saved only" when logged out', async () => {
    const onChange = vi.fn();
    render(<CastingFilters value={{ ...none, format: 'short' }} onChange={onChange} signedIn={false} />);
    expect(screen.queryByLabelText('Saved only')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(onChange).toHaveBeenCalledWith(none);
  });

  it('has no Clear button when nothing is filtered', () => {
    render(<CastingFilters value={none} onChange={() => {}} signedIn />);
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
  });
});

describe('<SaveToggle>', () => {
  it('saves a call', async () => {
    const fetch = mockFetch([200, { id: 2, saved: true }]);
    const onChange = vi.fn();
    render(<SaveToggle callId={2} roleName="Old Pip" saved={false} onChange={onChange} />);
    const button = screen.getByRole('button', { name: 'Save Old Pip' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(button);
    expect(sentUrl(fetch)).toBe('/api/casting/2/save');
    expect(sentInit(fetch).method).toBe('POST');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('unsaves a saved call', async () => {
    const fetch = mockFetch([200, { id: 2, saved: false }]);
    const onChange = vi.fn();
    render(<SaveToggle callId={2} roleName="Old Pip" saved onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Save Old Pip' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Save Old Pip' }));
    expect(sentInit(fetch).method).toBe('DELETE');
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('shows an error and keeps the state', async () => {
    mockFetch([401, { message: 'Log in first' }]);
    const onChange = vi.fn();
    render(<SaveToggle callId={2} roleName="Old Pip" saved={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Save Old Pip' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Log in first');
    expect(onChange).not.toHaveBeenCalled();
  });
});
