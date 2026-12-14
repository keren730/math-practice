// Saving and loading progress in this browser (localStorage).
import { KEY } from './config.js';
import { ST, BEST, S, setST, setBEST } from './state.js';
import { lv, setLv } from './settings.js';
import { dkey } from './model/stats.js';
import { classPush } from './cloud.js';

export const SK = KEY + '-stats', RK = KEY + '-run';

// Read everything an earlier visit saved.
export function loadAll() {
  try { setBEST(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { setBEST({}); }
  try { setLv(Number(localStorage.getItem(KEY + '-lv')) === 2 ? 2 : 1); } catch (e) { /* storage blocked */ }
  try { const x = JSON.parse(localStorage.getItem(SK) || 'null'); if (x && x.a) setST({ a: x.a, log: x.log || [], days: x.days || {}, name: x.name, lv: x.lv, pts: x.pts || {}, cls: x.cls || '', mid: x.mid || '' }); } catch (e) { /* ignore */ }
}

// Best score per subtopic (and level).
export function saveBest(id,p){try{if(!(BEST[id]>=p)){BEST[id]=p;localStorage.setItem(KEY,JSON.stringify(BEST))}}catch(e){}}

// Save progress, and refresh this kid's entry on the class board.
export const saveST=()=>{try{localStorage.setItem(SK,JSON.stringify(ST))}catch(e){}classPush()};

// One answered question (counted once per question, by its subtopic; last 20 kept).
export function rec(sub,ok){ /* תוצאה של שאלה אחת, לפי תת-נושא (חלון של 20 האחרונות) */
  if(!sub)return;const a=ST.a[sub]||(ST.a[sub]={c:0,t:0,r:''});a.t++;if(ok)a.c++;a.r=((a.r||'')+(ok?'1':'0')).slice(-20);
  const k=dkey(new Date());ST.days[k]=(ST.days[k]||0)+1;
  if(ok){ST.pts=ST.pts||{};ST.pts[k]=(ST.pts[k]||0)+(lv()===2?2:1);const keep=new Set();for(let i=0;i<21;i++){const d=new Date();d.setDate(d.getDate()-i);keep.add(dkey(d))}Object.keys(ST.pts).forEach(x=>{if(!keep.has(x))delete ST.pts[x]})} /* נקודה לתשובה נכונה, שתיים באתגר */
  saveST();
}

export function logSession(){ST.log.push({t:Date.now(),id:S.id,title:S.title,lv:lv(),s:S.score,n:S.qs.length});ST.log=ST.log.slice(-60);saveST()}

// The unfinished practice (so it can be resumed after leaving).
export function saveRun(ans){try{localStorage.setItem(RK,JSON.stringify({title:S.title,id:S.id,exact:S.exact,retry:S.retry,qs:S.qs,i:S.i,score:S.score,wrong:S.wrong,ans:!!ans,ts:Date.now()}))}catch(e){}}
export const clearRun=()=>{try{localStorage.removeItem(RK)}catch(e){}};
export function loadRun(){try{const r=JSON.parse(localStorage.getItem(RK)||'null');return r&&r.qs&&r.qs.length&&r.i<r.qs.length?r:null}catch(e){return null}}

export const getName=()=>ST.name||'';
export function setName(v){ST.name=v;saveST()}
export function setLevel(v){setLv(v);try{localStorage.setItem(KEY+'-lv',lv())}catch(e){}ST.lv=lv();saveST()}

// Delete progress and best scores, but keep the name, level and class.
export function resetProgress() {
  setST({ a: {}, log: [], days: {}, pts: {}, name: ST.name, lv: ST.lv, cls: ST.cls, mid: ST.mid });
  setBEST({});
  try { localStorage.removeItem(SK); localStorage.removeItem(KEY); localStorage.removeItem(RK); } catch (e) { /* ignore */ }
  saveST();
}
