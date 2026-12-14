// Place value, number line and sequences (workbook pp. 95-121).
import type { Level } from '../types';
import { fmt } from '../lib/format';
import { eq } from '../lib/markup';
import { R, pick, shuffle } from '../lib/random';
import { mc, num } from './make';

const PLACE=['מקום היחידות','מקום העשרות','מקום המאות','מקום האלפים','מקום עשרות האלפים','מקום מאות האלפים','מקום המיליונים'];

const PNAMES=['יחידות','עשרות','מאות','אלפים','עשרות אלפים','מאות אלפים','מיליונים'];
function pvTable(len: number, rows: (string|number)[][], hl: number){
  let h='<div style="overflow-x:auto"><table class="pv" dir="ltr"><tr>';
  for(let i=0;i<len;i++){const p=len-1-i;h+=`<th class="${p===3?'sep':''}${i===hl?' hl':''}">${PNAMES[p]}</th>`}
  h+='</tr>';
  rows.forEach(r=>{h+='<tr>';for(let i=0;i<len;i++){const p=len-1-i;h+=`<td class="${p===3?'sep':''}${i===hl?' hl':''}">${r[i]}</td>`}h+='</tr>'});
  return h+'</table></div>';
}

export function qDigitValue(lv: Level){
  const len=lv===1?5:R(5,6);const digs=shuffle([1,2,3,4,5,6,7,8,9]).slice(0,len);
  const N=Number(digs.join(''));const idx=R(0,len-1);const p=len-1-idx;const d=digs[idx];const val=d*10**p;
  const ds=[val*10,p>0?val/10:val*100,d,val*100,val/100>=1?val/100:val*1000,digs[(idx+1)%len]*10**p].filter(x=>x!==val);
  return mc(`מהו ערך הספרה <b>${d}</b> במספר ${eq(fmt(N))} ?`,fmt(val),ds.map(fmt),
   `הספרה ${d} נמצאת ב${PLACE[p]}, לכן ערכה הוא ${eq(fmt(val))}.`,{svg:pvTable(len,[digs],idx)});
}
export function qAddUnits(lv: Level){
  const U:[string,number][]=[['עשרות',10],['מאות',100],['אלפים',1000],['עשרות אלפים',10000]];
  const [name,u]=pick(U);const k=R(2,9);const N=R(10000,lv===1?99999:899999);const add=Math.random()<.6;
  if(!add&&N-k*u<=0)return qAddUnits(lv);
  const ans=add?N+k*u:N-k*u;
  if(lv===1&&ans>99999)return qAddUnits(lv); /* החוברת: עד 100,000 */
  return num(add?`מוסיפים ${k} ${name} למספר ${eq(fmt(N))}. איזה מספר מתקבל?`:`מחסירים ${k} ${name} מהמספר ${eq(fmt(N))}. איזה מספר מתקבל?`,ans,
   `${k} ${name} הם ${eq(fmt(k*u))}.<br>${eq(`${fmt(N)} ${add?'+':'−'} ${fmt(k*u)} = ${fmt(ans)}`)}<br>בטבלה רואים: הספרה ב${PLACE[String(u).length-1]} ${add?'גדלה':'קטנה'} ב-${k}.`,{svg:pvTable(String(N).length,[String(N).split('')],String(N).length-String(u).length)});
}
export function qWriteNumber(lv: Level){
  const len=lv===1?5:R(5,6);const ds=[];
  for(let i=0;i<len;i++){ds.push(i===0?R(2,9):(Math.random()<.3?0:R(2,9)))}
  const names=PNAMES;
  const parts:string[]=[];let n=0;
  ds.forEach((d,i)=>{const p=len-1-i;n+=d*10**p;if(d>0)parts.push(`${d} ${names[p]}`)});
  const txt=parts.length>1?parts.slice(0,-1).join(', ')+' ו-'+parts[parts.length-1]:parts[0];
  const zeros=ds.some((d,i)=>d===0);
  return num(`כתבו במספרים: <b>${txt}</b>`,n,
   `כותבים כל ספרה במקומה${zeros?', ובמקום שאין בו כלום כותבים 0':''}: ${eq(fmt(n))}`,{svg:pvTable(len,[ds.map(d=>d>0?d:'')],-1)});
}
export function qCompareBig(lv: Level){
  const len=lv===1?5:R(5,6);const a=[R(1,9)];for(let i=1;i<len;i++)a.push(R(0,9));
  const pos=R(1,len-1);const b=a.slice();let nd;do{nd=R(0,9)}while(nd===a[pos]);b[pos]=nd;
  const A=Number(a.join('')),B=Number(b.join(''));const big=Math.max(A,B),small=Math.min(A,B);
  return mc(`איזה מספר גדול יותר?`,fmt(big),[fmt(small)],
   `משווים ספרה אחר ספרה, מהספרה השמאלית ביותר. ההבדל הראשון הוא ב${PLACE[len-1-pos]}: ${a[pos]} מול ${b[pos]}. לכן ${eq(fmt(big))} גדול יותר.`,{fixed:false,svg:pvTable(len,[a,b],-1)});
}
function lineSvg(A: number, B: number, k: number){
  const x0=50,x1=550,y=78,st=(x1-x0)/10;
  let s=`<svg viewBox="0 0 600 140" class="fig"><line x1="20" y1="${y}" x2="580" y2="${y}" stroke="#334" stroke-width="3"/>`;
  for(let i=0;i<=10;i++){const x=x0+i*st,h=i%5===0?15:9;s+=`<line x1="${x}" y1="${y-h}" x2="${x}" y2="${y+h}" stroke="#334" stroke-width="2.5"/>`}
  s+=`<text x="${x0}" y="${y+40}" text-anchor="middle" font-size="19" font-weight="700">${fmt(A)}</text><text x="${x1}" y="${y+40}" text-anchor="middle" font-size="19" font-weight="700">${fmt(B)}</text>`;
  const x=x0+k*st;
  s+=`<polygon points="${x-10},${y-48} ${x+10},${y-48} ${x},${y-22}" fill="#c23b2e"/><text x="${x}" y="${y-56}" text-anchor="middle" font-size="26" font-weight="800" fill="#c23b2e" style="fill:#c23b2e">?</text></svg>`;
  return s;
}
export function qLine(lv: Level){
  const st=pick(lv===1?[100,1000,10000]:[100,200,500,1000,2000,5000,10000,20000]);const A=R(0,4)*st*10;const B=A+10*st;const k=R(1,9);
  return num(`על ישר המספרים יש 10 חלקים שווים בין שני המספרים המסומנים. איזה מספר מסומן בחץ?`,A+k*st,
   `בין ${eq(fmt(A))} ל-${eq(fmt(B))} יש 10 חלקים שווים.<br>גודל כל חלק: ${eq(`(${fmt(B)} − ${fmt(A)}) ÷ 10 = ${fmt(st)}`)}<br>החץ נמצא אחרי ${k} חלקים: ${eq(`${fmt(A)} + ${k} × ${fmt(st)} = ${fmt(A+k*st)}`)}`,{svg:lineSvg(A,B,k)});
}
export function qMiddle(lv: Level){
  const m=pick(lv===1?[1000,10000]:[1000,2000,5000,10000]);const X=R(1,lv===1?9:30)*m;const gap=R(1,6)*2;const Y=X+gap*m;
  return num(`איזה מספר נמצא בדיוק באמצע בין ${eq(fmt(X))} לבין ${eq(fmt(Y))} ?`,(X+Y)/2,
   `המרחק בין המספרים: ${eq(fmt(Y-X))}. חצי מהמרחק: ${eq(fmt((Y-X)/2))}.<br>${eq(`${fmt(X)} + ${fmt((Y-X)/2)} = ${fmt((X+Y)/2)}`)}`);
}
function seqParams(lv: Level){
  const step=pick(lv===1?[10,100,500,1000,10000]:[10,50,100,250,500,1000,2000,5000,10000,25000]);const down=Math.random()<(lv===1?.3:.4);
  let base=lv===1?R(1,90)*1000:R(1,300)*1000+(Math.random()<.5?R(0,9)*100:0);if(lv!==1&&step<1000&&Math.random()<.5)base=R(100,9000)*10;
  if(down&&base<8*step)base+=8*step;
  if(lv===1&&!down&&base+6*step>99000)base=R(1,Math.floor((99000-6*step)/1000))*1000; /* החוברת: עד 100,000 */
  if(lv===1&&down&&base>99000)base=R(Math.ceil(6*step/1000),99)*1000;
  const t=Array.from({length:7},(_,i)=>down?base-i*step:base+i*step);
  return {step,down,t};
}
export function qSeqNext(lv: Level){
  const {step,down,t}=seqParams(lv);
  return num(`המשיכו את הסדרה: ${eq(t.slice(0,4).map(fmt).join(' , ')+' , ?')}`,t[4],
   `הדילוג הוא ${eq(fmt(step))} (${down?'הסדרה יורדת':'הסדרה עולה'}).<br>${eq(`${fmt(t[3])} ${down?'−':'+'} ${fmt(step)} = ${fmt(t[4])}`)}`);
}
export function qSeqMiss(lv: Level){
  const {step,down,t}=seqParams(lv);const h=R(1,4);const arr=t.slice(0,6).map((x,i)=>i===h?'?':fmt(x));
  return num(`איזה מספר חסר בסדרה? ${eq(arr.join(' , '))}`,t[h],
   `הדילוג הוא ${eq(fmt(step))}. ${down?'מחסירים':'מוסיפים'} את הדילוג מהמספר שלפני החסר:<br>${eq(`${fmt(t[h-1])} ${down?'−':'+'} ${fmt(step)} = ${fmt(t[h])}`)}`);
}
export function qSeqStep(lv: Level){
  const {step,down,t}=seqParams(lv);
  return num(`בכמה מדלגים בסדרה? ${eq(t.slice(0,5).map(fmt).join(' , ')+' , ...')}`,step,
   `מחסרים בין שני מספרים סמוכים: ${eq(`${fmt(down?t[0]:t[1])} − ${fmt(down?t[1]:t[0])} = ${fmt(step)}`)}`);
}
export function qExpanded(lv: Level){
  const len=lv===1?5:R(5,6);const ds=[];
  for(let i=0;i<len;i++)ds.push(i===0?R(1,9):R(0,9));
  const N=Number(ds.join(''));
  if(Math.random()<.6){
    const expr=ds.map((d,i)=>`${d} × ${fmt(10**(len-1-i))}`).join(' + ');
    return num(`איזה מספר מתקבל? ${eq(expr)}`,N,
     `כל ספרה נכנסת למקום שלה (ספרה 0 – מקום ריק): ${eq(fmt(N))}`,{svg:pvTable(len,[ds],-1)});
  }
  const vals=shuffle(ds.map((d,i)=>d*10**(len-1-i)).filter(v=>v>0));
  return num(`איזה מספר מתקבל? ${eq(vals.map(fmt).join(' + '))}`,N,
   `מחברים את הערכים: ${eq(`${vals.map(fmt).join(' + ')} = ${fmt(N)}`)}`);
}
export function qPlaceOp(lv: Level){
  const u=pick([10,100,1000]),k=R(2,9),N=R(10000,lv===1?99999:899999),add=Math.random()<.5;
  const ans=add?N+k*u:N-k*u;
  if(ans<=0||(lv===1&&ans>99999))return qPlaceOp(lv);
  return num(`נתון ש-${eq(`● = ${k}`)}. חשבו: ${eq(`${fmt(N)} ${add?'+':'−'} ● × ${fmt(u)}`)}`,ans,
   `קודם כפל: ${eq(`● × ${fmt(u)} = ${k} × ${fmt(u)} = ${fmt(k*u)}`)}<br>אחר כך ${add?'חיבור':'חיסור'}: ${eq(`${fmt(N)} ${add?'+':'−'} ${fmt(k*u)} = ${fmt(ans)}`)}`);
}
export function qNeighbor(lv: Level){
  const X=pick([R(11,99)*1000,R(100,990)*100,R(1000,9900)*10]);
  if(Math.random()<.5)return num(`מהו המספר שבא <b>לפני</b> ${eq(fmt(X))} ?`,X-1,
   `המספר שלפני הוא קטן ב-1: ${eq(`${fmt(X)} − 1 = ${fmt(X-1)}`)}<br>כשמחסירים 1 ממספר שנגמר באפסים, האפסים הופכים ל-9.`);
  return num(`מהו המספר שבא <b>אחרי</b> ${eq(fmt(X-1))} ?`,X,
   `המספר שאחרי הוא גדול ב-1: ${eq(`${fmt(X-1)} + 1 = ${fmt(X)}`)}<br>כשמוסיפים 1 למספר שנגמר ב-9, מתחלפת ספרה ונוצרים אפסים.`);
}
export function qNumGrid(lv: Level){
  const cols=4,rows=5,s=R(1000,9900)*10+R(0,9),h=R(2,cols*rows-3);
  let t='<div style="overflow-x:auto"><table dir="ltr" style="border-collapse:collapse;margin:0 auto">';
  for(let r=0;r<rows;r++){t+='<tr>';for(let c=0;c<cols;c++){const i=r*cols+c;
    t+=`<td style="border:1.5px solid #b7c2dc;padding:5px 7px;font-size:14px;text-align:center;${i===h?'background:#fff3bf;font-weight:800;color:#c23b2e':''}">${i===h?'?':fmt(s+i)}</td>`}t+='</tr>'}
  t+='</table></div>';
  return num(`בלוח המספרים כל מספר גדול ב-1 מהמספר שלפניו. איזה מספר מוסתר במקום סימן השאלה?`,s+h,
   `המספר שבא לפני ה-? הוא ${eq(fmt(s+h-1))}, והוא גדול ב-1 מהקודם. לכן: ${eq(`${fmt(s+h-1)} + 1 = ${fmt(s+h)}`)}<br>אפשר גם לבדוק עם המספר שאחריו: ${eq(fmt(s+h+1))}.`,{svg:t});
}
export function qLineSeg(lv: Level){
  const st=pick(lv===1?[10,100,1000]:[10,100,1000,5000,10000]);
  const lo=R(10,90)*st,X=lo+R(1,st-1);
  const seg=(a:number)=>`${fmt(a)} ל-${fmt(a+st)}`;
  return mc(`על ישר המספרים יש קפיצות של ${fmt(st)}. בין אילו שני מספרים נמצא המספר ${eq(fmt(X))} ?`,seg(lo),[seg(lo-st),seg(lo+st),seg(lo+2*st),seg(lo-2*st)],
   `מחפשים את המספר העגול הגדול ביותר שקטן מ-${eq(fmt(X))}: ${eq(fmt(lo))}.<br>המספר העגול הבא הוא ${eq(fmt(lo+st))}. לכן ${eq(fmt(X))} נמצא בין ${eq(seg(lo))}.`);
}
