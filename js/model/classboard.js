// Pure class-board logic: class codes, invite links, weekly points, ranking and ranks.
import { dkey, subStat, streak } from './stats.js';
import { cleanName } from '../lib/format.js';
import { ALLSUBS } from '../questions/topics.js';

export const CLASS_RE=/^[a-z0-9\u05d0-\u05ea]{4,20}$/; /* אותיות עבריות, אותיות לטיניות וספרות */
export const normClass=v=>String(v||'').toLowerCase().replace(/[^a-z0-9\u05d0-\u05ea]/g,'');
export const weekStartOf=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()-d.getDay()); /* השבוע מתחיל ביום ראשון */
export const weekKeyOf=d=>dkey(weekStartOf(d));
export const inviteFrom=q=>{const c=normClass(new URLSearchParams(q).get('class')||'');return CLASS_RE.test(c)?c:''}; /* קוד כיתה מקישור הזמנה */
export const inviteUrl=(base,cls)=>base+'?class='+encodeURIComponent(cls);
export function weekPts(st,now=new Date()){const w=weekStartOf(now);let n=0;for(let i=0;i<7;i++)n+=((st&&st.pts)||{})[dkey(new Date(w.getFullYear(),w.getMonth(),w.getDate()+i))]||0;return n}
export function memberDoc(st,now=new Date()){ /* מה משותף עם הכיתה: כינוי ומספרים בלבד */
  const rows=ALLSUBS.map(x=>subStat(x.id,st)),t=rows.reduce((a,r)=>a+r.t,0),c=rows.reduce((a,r)=>a+r.c,0);
  return {n:cleanName(st.name||'')||'חבר',w:weekPts(st,now),a:t?Math.round(c/t*100):0,s:streak(st),t,k:weekKeyOf(now),u:now.getTime()};
}
export function rankBoard(list,wk){return list.map(m=>({...m,w:m.k===wk?m.w:0})).sort((x,y)=>y.w-x.w||y.a-x.a||String(x.n).localeCompare(String(y.n),'he'))}
const TIERS=[['ניצוץ',0],['להבה',15],['כוכב',40],['מטאור',80],['גלקסיה',150]];
export function tierOf(w){let i=0;TIERS.forEach((t,k)=>{if(w>=t[1])i=k});const nx=TIERS[i+1];return {name:TIERS[i][0],idx:i,next:nx?nx[0]:null,need:nx?nx[1]-w:0,pct:nx?Math.round((w-TIERS[i][1])/(nx[1]-TIERS[i][1])*100):100}}
