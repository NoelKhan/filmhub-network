'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, tokenStore } from './api';
import type { Profile } from './types';

interface Session {
  user: Profile | null;
  ready: boolean;
  signIn(token: string, user: Profile): void;
  signOut(): void;
  refresh(): Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUser(null);
      setReady(true);
      return;
    }
    try {
      setUser(await api<Profile>('/api/me'));
    } catch {
      tokenStore.clear();
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // Load the signed-in person once, from the token saved in this browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const value = useMemo<Session>(
    () => ({
      user,
      ready,
      refresh,
      signIn(token, u) {
        tokenStore.set(token);
        setUser(u);
        setReady(true);
      },
      signOut() {
        tokenStore.clear();
        setUser(null);
      },
    }),
    [user, ready, refresh],
  );
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const s = useContext(SessionContext);
  if (!s) throw new Error('useSession must be used inside <SessionProvider>');
  return s;
}
