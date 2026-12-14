// Firestore access for the class board (the only thing stored in the cloud).
import { FIREBASE, FB_DB, SDK_VERSION, CLOUD_ON } from './config.js';
import { ST } from './state.js';
import { memberDoc } from './model/classboard.js';

let FS=null;
export async function fs(){
  if(FS)return FS;if(!CLOUD_ON())return null;
  try{const V=SDK_VERSION,[a,f]=await Promise.all([import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`)]);
    FS={db:f.getFirestore(a.initializeApp(FIREBASE),FB_DB),doc:f.doc,setDoc:f.setDoc,getDoc:f.getDoc,getDocs:f.getDocs,deleteDoc:f.deleteDoc,collection:f.collection,query:f.query,limit:f.limit,onSnapshot:f.onSnapshot};return FS}catch(e){return null}
}
// Tests inject a fake Firestore client here.
export function setCloudDriver(d) { FS = d; }

let classTimer = null, BOARD = [], BOARD_UNSUB = null, BOARD_ST = 'wait';

// Write this kid's entry (nickname + weekly numbers) to the class board, debounced.
export function classPush(now){
  if(!ST.cls||!ST.mid||!CLOUD_ON())return;clearTimeout(classTimer);
  classTimer=setTimeout(async()=>{if(!ST.cls||!ST.mid)return;const f=await fs();if(!f)return;
    try{await f.setDoc(f.doc(f.db,'classes',ST.cls,'members',ST.mid),memberDoc(ST))}catch(e){}},now?0:3000);
}

// The live class board: start listening (onChange is called on every update), stop, and read the latest.
export function stopBoard(){if(BOARD_UNSUB){try{BOARD_UNSUB()}catch(e){}BOARD_UNSUB=null}}
export async function startBoard(onChange){
  stopBoard();BOARD_ST='wait';if(!ST.cls||!CLOUD_ON())return;
  const f=await fs();if(!f){BOARD_ST='err';return onChange()}
  try{BOARD_UNSUB=f.onSnapshot(f.query(f.collection(f.db,'classes',ST.cls,'members'),f.limit(50)),
    snap=>{BOARD=snap.docs.map(d=>({id:d.id,...d.data()}));BOARD_ST='ok';onChange()},()=>{BOARD_ST='err';onChange()})}catch(e){BOARD_ST='err';onChange()}
}
export const board = () => ({ list: BOARD, status: BOARD_ST });
