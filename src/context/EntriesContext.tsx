import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import * as entriesService from '../services/entriesService';
import type { Entry, EntryInput } from '../types/entry';
import { getErrorMessage } from '../utils/errors';
import { useCurrentUser } from './AuthContext';

type LoadStatus = 'loading' | 'ready' | 'error';

type FetchResult = { ok: true; entries: Entry[] } | { ok: false; message: string };

interface EntriesContextValue {
  entries: Entry[];
  /** State of the first load; pull-to-refresh is tracked separately in `refreshing`. */
  status: LoadStatus;
  error: string | null;
  refreshing: boolean;
  /** Full reload with a loading state (used by "Try again"). */
  reload: () => Promise<void>;
  /** Pull-to-refresh: fetches fresh data from the server while keeping the list on screen. */
  refresh: () => Promise<void>;
  getEntry: (id: string) => Entry | undefined;
  fetchEntry: (id: string) => Promise<Entry | null>;
  createEntry: (input: EntryInput) => Promise<Entry>;
  updateEntry: (id: string, input: EntryInput) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  deleteEntry: (id: string) => Promise<void>;
}

const EntriesContext = createContext<EntriesContextValue | null>(null);

const byVisitDateDesc = (a: Entry, b: Entry) => b.visitedAt.getTime() - a.visitedAt.getTime();

/**
 * Single source of truth for the signed-in user's entries. Every screen (list, favorites,
 * details, form) reads from here, so a mutation on one screen updates all the others at once.
 */
export function EntriesProvider({ children }: PropsWithChildren) {
  const { uid } = useCurrentUser();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  /** GET the list from the server. Never throws: failures come back as a message. */
  const fetchList = useCallback(
    (): Promise<FetchResult> =>
      entriesService.fetchEntries(uid).then(
        (fresh) => ({ ok: true, entries: fresh }),
        (e: unknown) => ({ ok: false, message: getErrorMessage(e, 'Could not load your journal.') }),
      ),
    [uid],
  );

  const applyResult = useCallback((result: FetchResult) => {
    if (result.ok) {
      setEntries(result.entries);
      setError(null);
      setStatus('ready');
    } else {
      setError(result.message);
      // A failed pull-to-refresh keeps the already-loaded list on screen (with a banner).
      setStatus((current) => (current === 'ready' ? current : 'error'));
    }
  }, []);

  // Initial load (`status` starts as 'loading'). `active` drops a stale response if the
  // provider unmounts first, e.g. when the user logs out mid-request.
  useEffect(() => {
    let active = true;
    fetchList().then((result) => {
      if (active) applyResult(result);
    });
    return () => {
      active = false;
    };
  }, [fetchList, applyResult]);

  const reload = useCallback(async () => {
    setStatus('loading');
    setError(null);
    applyResult(await fetchList());
  }, [fetchList, applyResult]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    applyResult(await fetchList());
    setRefreshing(false);
  }, [fetchList, applyResult]);

  const getEntry = useCallback((id: string) => entries.find((e) => e.id === id), [entries]);

  const fetchEntry = useCallback(
    async (id: string) => {
      const entry = await entriesService.fetchEntry(uid, id);
      setEntries((current) => {
        const others = current.filter((e) => e.id !== id);
        return entry ? [...others, entry].sort(byVisitDateDesc) : others;
      });
      return entry;
    },
    [uid],
  );

  const createEntry = useCallback(
    async (input: EntryInput) => {
      const created = await entriesService.createEntry(uid, input);
      setEntries((current) => [created, ...current].sort(byVisitDateDesc));
      return created;
    },
    [uid],
  );

  const updateEntry = useCallback(
    async (id: string, input: EntryInput) => {
      await entriesService.updateEntry(uid, id, input);
      setEntries((current) =>
        current
          .map((e) => (e.id === id ? { ...e, ...input, updatedAt: new Date() } : e))
          .sort(byVisitDateDesc),
      );
    },
    [uid],
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const entry = entries.find((e) => e.id === id);
      if (!entry) return;
      const isFavorite = !entry.isFavorite;
      const apply = (value: boolean) =>
        setEntries((current) =>
          current.map((e) => (e.id === id ? { ...e, isFavorite: value } : e)),
        );

      apply(isFavorite); // optimistic: the heart reacts instantly
      try {
        await entriesService.updateEntry(uid, id, { isFavorite });
      } catch (e) {
        apply(!isFavorite); // roll back
        throw e;
      }
    },
    [uid, entries],
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      await entriesService.deleteEntry(uid, id);
      setEntries((current) => current.filter((e) => e.id !== id));
    },
    [uid],
  );

  const value = useMemo<EntriesContextValue>(
    () => ({
      entries,
      status,
      error,
      refreshing,
      reload,
      refresh,
      getEntry,
      fetchEntry,
      createEntry,
      updateEntry,
      toggleFavorite,
      deleteEntry,
    }),
    [
      entries,
      status,
      error,
      refreshing,
      reload,
      refresh,
      getEntry,
      fetchEntry,
      createEntry,
      updateEntry,
      toggleFavorite,
      deleteEntry,
    ],
  );

  return <EntriesContext.Provider value={value}>{children}</EntriesContext.Provider>;
}

export function useEntries(): EntriesContextValue {
  const context = useContext(EntriesContext);
  if (!context) throw new Error('useEntries must be used inside <EntriesProvider>');
  return context;
}
