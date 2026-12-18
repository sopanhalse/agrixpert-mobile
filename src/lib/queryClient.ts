import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import { QueryClient } from '@tanstack/react-query';

const DAY = 24 * 60 * 60 * 1000;

/**
 * Query cache that survives app restarts, so farms, cycles and the activity timeline can be read
 * without a network (spec section 6: poor connectivity). Writes still need a connection; they use
 * client-generated ids, so retrying a write that may have reached the server is safe.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, staleTime: 60_000, gcTime: 7 * DAY, networkMode: 'offlineFirst' },
    mutations: { networkMode: 'online' },
  },
});

export const persister = createAsyncStoragePersister({
  storage: AsyncStorage,
  key: 'agrixpert-query-cache',
  throttleTime: 2000,
});

export const persistOptions = {
  persister,
  maxAge: 7 * DAY,
  /** Bump when cached response shapes change so stale data is dropped. */
  buster: 'api-v0.3.0',
};
