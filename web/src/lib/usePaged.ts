'use client';
import { useEffect, useRef } from 'react';
import { api } from './api';
import { useLoad } from './useLoad';

export type Page<K extends string, T> = { [key in K]: T[] } & { next: string | null };

/**
 * Load the first page of a cursor-paged list (`{ [key]: T[], next }`), and `more()` to append the next
 * one. A new `path` (different filters, say) starts again from the first page.
 */
export function usePaged<T, K extends string = string>(path: string | null, key: K) {
  const { data, setData, error } = useLoad<Page<K, T>>(path);
  const current = useRef(path);
  useEffect(() => {
    current.current = path;
  }, [path]);

  async function more() {
    if (!path || !data?.next) return;
    const page = await api<Page<K, T>>(
      `${path}${path.includes('?') ? '&' : '?'}cursor=${encodeURIComponent(data.next)}`,
    );
    if (current.current !== path) return; // the filters changed while this page was loading
    setData({ ...page, [key]: [...data[key], ...page[key]] });
  }

  const setItems = (items: T[]) => data && setData({ ...data, [key]: items });
  return { items: data ? data[key] : null, next: data?.next ?? null, more, setItems, error };
}
