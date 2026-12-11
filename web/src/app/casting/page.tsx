'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import {
  CastingFilters,
  filtersFromParams,
  filtersToQuery,
  type CastingFilterValue,
} from '@/components/CastingFilters';
import { LoadMore } from '@/components/LoadMore';
import { SaveToggle } from '@/components/SaveToggle';
import { useSession } from '@/lib/session';
import type { CastingCall } from '@/lib/types';
import { usePaged } from '@/lib/usePaged';

function CastingList() {
  const { user, ready } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  // The filters live in the URL, so a filtered list can be shared or bookmarked.
  const filters = filtersFromParams(useSearchParams());
  const query = filtersToQuery(filters);
  const { items, next, more, setItems } = usePaged<CastingCall>(
    ready ? `/api/casting${query ? `?${query}` : ''}` : null,
    'castingCalls',
  );
  const setFilters = (f: CastingFilterValue) => {
    const q = filtersToQuery(f);
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  };
  return (
    <>
      <CastingFilters value={filters} onChange={setFilters} signedIn={!!user} />
      <ul className="grid" aria-label="Casting calls">
        {items?.map((c) => (
          <li key={c.id} className="card">
            <div className="card-head">
              <p className="kind">
                {c.production.title} · {c.production.format}
                {c.production.location && ` · ${c.production.location}`}
              </p>
              {user && (
                <SaveToggle
                  callId={c.id}
                  roleName={c.roleName}
                  saved={c.saved}
                  onChange={(saved) => setItems(items.map((x) => (x.id === c.id ? { ...x, saved } : x)))}
                />
              )}
            </div>
            <Link href={`/casting/${c.id}`}>
              <strong>{c.roleName}</strong>
            </Link>
            <p>{c.description}</p>
            <p className="muted small">
              Closes {c.closesOn} · {c.applicationCount} applied
              {c.myApplication && ` · you applied (${c.myApplication.status})`}
            </p>
          </li>
        ))}
      </ul>
      {items && items.length === 0 && (
        <p className="muted">{query ? 'No open calls match those filters.' : 'No open calls right now.'}</p>
      )}
      <LoadMore next={next} onMore={more} />
    </>
  );
}

export default function CastingPage() {
  return (
    <section>
      <h1>Casting calls</h1>
      <p className="muted">
        Open calls, closing soonest first. Production owners post calls from their production page.
      </p>
      <Suspense fallback={<p className="muted">Loading…</p>}>
        <CastingList />
      </Suspense>
    </section>
  );
}
