import { useSyncExternalStore } from 'react';
import { isMuted, setMuted, subscribeMuted } from '../lib/sound';

/** The sound on/off setting, shared by every component that shows it. */
export function useMuted(): [boolean, (muted: boolean) => void] {
  return [useSyncExternalStore(subscribeMuted, isMuted), setMuted];
}
