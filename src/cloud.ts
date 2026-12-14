// Firestore access for the class board (the only thing stored in the cloud).
// The rest of the app talks to a small CloudDriver, so tests can swap in a fake one.
import { FIREBASE, FB_DB, CLOUD_ON } from './config';
import type { BoardMember, MemberDoc } from './types';

export interface CloudDriver {
  /** Write (or overwrite) one member's entry. */
  put(cls: string, mid: string, doc: MemberDoc): Promise<void>;
  /** Remove one member's entry. */
  remove(cls: string, mid: string): Promise<void>;
  /** Does the class have at least one member? */
  exists(cls: string): Promise<boolean>;
  /** Listen to the board (up to 50 members). Returns the function that stops listening. */
  subscribe(cls: string, onList: (list: BoardMember[]) => void, onError: () => void): () => void;
}

let driver: CloudDriver | null = null;
let loading: Promise<CloudDriver | null> | null = null;

/** Tests inject a fake driver here. */
export function setCloudDriver(d: CloudDriver | null) { driver = d; loading = null; }

async function createFirebaseDriver(): Promise<CloudDriver | null> {
  try {
    // Loaded on demand: the Firebase SDK is big, and only kids in a class need it.
    const [{ initializeApp }, fs] = await Promise.all([import('firebase/app'), import('firebase/firestore')]);
    const db = fs.getFirestore(initializeApp(FIREBASE), FB_DB);
    const members = (cls: string) => fs.collection(db, 'classes', cls, 'members');
    return {
      put: (cls, mid, doc) => fs.setDoc(fs.doc(db, 'classes', cls, 'members', mid), doc),
      remove: (cls, mid) => fs.deleteDoc(fs.doc(db, 'classes', cls, 'members', mid)),
      exists: async cls => !(await fs.getDocs(fs.query(members(cls), fs.limit(1)))).empty,
      subscribe: (cls, onList, onError) => fs.onSnapshot(
        fs.query(members(cls), fs.limit(50)),
        snap => onList(snap.docs.map(d => ({ id: d.id, ...(d.data() as MemberDoc) }))),
        () => onError(),
      ),
    };
  } catch {
    return null;
  }
}

/** The driver, or null when the cloud is off or could not be reached. */
export async function getDriver(): Promise<CloudDriver | null> {
  if (driver) return driver;
  if (!CLOUD_ON()) return null;
  loading ||= createFirebaseDriver().then(d => { driver = d; loading = null; return d; });
  return loading;
}
