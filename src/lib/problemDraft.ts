import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { newId } from './farmData';
import { uploadPhoto, type LocalPhoto } from './upload';

export const MAX_PROBLEM_PHOTOS = 5;

/** Uploading until it has an uploadId or has failed. */
export interface DraftPhoto extends LocalPhoto {
  key: string;
  uploadId?: string;
  failed?: boolean;
}

interface Draft {
  /** The farmer who wrote it: phones are shared, so another account never sees it. */
  owner: string | null;
  /** Id of the report once sent, so sending again after a lost reply cannot make a duplicate. */
  id: string;
  farmId?: string;
  cycleId?: string;
  categoryId?: string;
  answers: Record<string, string | undefined>;
  description: string;
  photos: DraftPhoto[];
}

const blank = (): Draft => ({
  owner: null,
  id: newId(),
  farmId: undefined,
  cycleId: undefined,
  categoryId: undefined,
  answers: {},
  description: '',
  photos: [],
});

/**
 * The unsent problem report. Every change is saved on the device, so it survives a closed app or a lost
 * connection (spec 3.4).
 */
export const useProblemDraft = create<Draft & { loaded: boolean }>()(
  persist((): Draft & { loaded: boolean } => ({ ...blank(), loaded: false }), {
    name: 'agrixpert-problem-draft',
    storage: createJSONStorage(() => AsyncStorage),
    partialize: ({ loaded: _loaded, ...draft }) => draft,
    onRehydrateStorage: () => () => useProblemDraft.setState({ loaded: true }),
  }),
);

const { getState, setState } = useProblemDraft;

export const updateDraft = (change: Partial<Draft>) => setState(change);

export const clearDraft = () => setState(blank());

export function newDraft(owner: string, cycleId?: string) {
  setState({ ...blank(), owner, cycleId });
}

/** Opens this farmer's unsent report, or a new one. Returns true if there was something to continue. */
export function openDraft(owner: string, cycleId?: string): boolean {
  const draft = getState();
  const started = !!draft.categoryId || draft.photos.length > 0 || draft.description.trim() !== '';
  if (draft.owner !== owner || !started) {
    newDraft(owner, cycleId);
    return false;
  }
  setState({ photos: draft.photos.map((p) => ({ ...p, failed: false })) });
  void uploadDraftPhotos();
  return true;
}

export function addDraftPhotos(photos: LocalPhoto[]) {
  const added = photos.map((p) => ({ ...p, key: newId() }));
  setState((s) => ({ photos: [...s.photos, ...added].slice(0, MAX_PROBLEM_PHOTOS) }));
  void uploadDraftPhotos();
}

export function removeDraftPhoto(key: string) {
  setState((s) => ({ photos: s.photos.filter((p) => p.key !== key) }));
}

/** Tries every failed photo again: they usually failed together, when the connection dropped. */
export function retryDraftPhotos() {
  setState((s) => ({ photos: s.photos.map((p) => ({ ...p, failed: false })) }));
  void uploadDraftPhotos();
}

function patchPhoto(key: string, change: Partial<DraftPhoto>) {
  setState((s) => ({ photos: s.photos.map((p) => (p.key === key ? { ...p, ...change } : p)) }));
}

let running: Promise<void> | null = null;

/**
 * Uploads photos while the farmer answers the questions, one at a time: weak connections and phones
 * with little memory cope better. Photos already uploaded are never sent again.
 */
export function uploadDraftPhotos(): Promise<void> {
  running ??= uploadWaiting().finally(() => {
    running = null;
  });
  return running;
}

async function uploadWaiting() {
  for (;;) {
    const next = getState().photos.find((p) => !p.uploadId && !p.failed);
    if (!next) return;
    try {
      patchPhoto(next.key, { uploadId: await uploadPhoto(next, 'PROBLEM_PHOTO') });
    } catch (e) {
      patchPhoto(next.key, { failed: true });
      // No connection (a TypeError, see uploadPhoto): the others would only wait for the same failure.
      if (e instanceof TypeError) {
        setState((s) => ({ photos: s.photos.map((p) => (p.uploadId ? p : { ...p, failed: true })) }));
        return;
      }
    }
  }
}
