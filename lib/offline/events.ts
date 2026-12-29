/** Lets screens and the sync runtime react to IndexedDB changes. */
export const LOCAL_CHANGE = "nocfi:local-change";
export const DATA_SYNCED = "nocfi:data-synced";
export const SYNC_STATE = "nocfi:sync-state";

export function emit(name: typeof LOCAL_CHANGE | typeof DATA_SYNCED | typeof SYNC_STATE) {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(name));
}
