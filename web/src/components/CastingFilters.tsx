'use client';
import { FORMATS } from '@/lib/types';

const CLOSING = [7, 14, 30, 90];

export interface CastingFilterValue {
  location: string;
  format: string;
  closingWithin: string;
  saved: boolean;
}

/** Read the filters from a URL query (unknown values are dropped, so a bad link still loads). */
export function filtersFromParams(p: URLSearchParams): CastingFilterValue {
  const format = p.get('format') ?? '';
  const within = p.get('closingWithin') ?? '';
  return {
    location: p.get('location') ?? '',
    format: (FORMATS as readonly string[]).includes(format) ? format : '',
    closingWithin: /^\d+$/.test(within) && +within >= 1 && +within <= 90 ? within : '',
    saved: p.get('saved') === '1',
  };
}

/** The query string for the filters that are set, in a stable order (shared links stay short). */
export function filtersToQuery(f: CastingFilterValue): string {
  const q = new URLSearchParams();
  if (f.location.trim()) q.set('location', f.location.trim());
  if (f.format) q.set('format', f.format);
  if (f.closingWithin) q.set('closingWithin', f.closingWithin);
  if (f.saved) q.set('saved', '1');
  return q.toString();
}

export function CastingFilters({
  value,
  onChange,
  signedIn,
}: {
  value: CastingFilterValue;
  onChange: (next: CastingFilterValue) => void;
  signedIn: boolean;
}) {
  const set = (patch: Partial<CastingFilterValue>) => onChange({ ...value, ...patch });
  const any = filtersToQuery(value) !== '';
  return (
    <div className="filters" role="search" aria-label="Filter casting calls">
      <label>
        Location
        <input value={value.location} onChange={(e) => set({ location: e.target.value })} placeholder="Any city" />
      </label>
      <label>
        Format
        <select value={value.format} onChange={(e) => set({ format: e.target.value })}>
          <option value="">Any format</option>
          {FORMATS.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <label>
        Closes within
        <select value={value.closingWithin} onChange={(e) => set({ closingWithin: e.target.value })}>
          <option value="">Any time</option>
          {CLOSING.map((d) => (
            <option key={d} value={String(d)}>
              {d} days
            </option>
          ))}
        </select>
      </label>
      {signedIn && (
        <label className="inline">
          <input type="checkbox" checked={value.saved} onChange={(e) => set({ saved: e.target.checked })} />
          Saved only
        </label>
      )}
      {any && (
        <button
          type="button"
          className="secondary"
          onClick={() => onChange({ location: '', format: '', closingWithin: '', saved: false })}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
