// An in-memory stand-in for Firestore, for tests of the class board.
import type { CloudDriver } from '../cloud';
import type { BoardMember, MemberDoc } from '../types';

export function fakeCloud() {
  const store = new Map<string, MemberDoc>();              // "<class>/<member id>" -> document
  const subs = new Set<() => void>();
  const notify = () => subs.forEach(f => f());
  const members = (cls: string): BoardMember[] =>
    [...store].filter(([k]) => k.startsWith(cls + '/')).map(([k, v]) => ({ id: k.slice(cls.length + 1), ...v }));

  const driver: CloudDriver = {
    put: async (cls, mid, doc) => { store.set(cls + '/' + mid, doc); notify(); },
    remove: async (cls, mid) => { store.delete(cls + '/' + mid); notify(); },
    exists: async cls => members(cls).length > 0,
    subscribe: (cls, onList) => { const f = () => onList(members(cls)); subs.add(f); f(); return () => { subs.delete(f); }; },
  };
  return { driver, store, members };
}
