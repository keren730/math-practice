// Fractions: identifying, mixed numbers, comparing.
import type { Level } from '../types';
import { eq, fr, mx } from '../lib/markup';
import { R, pick, shuffle } from '../lib/random';
import { mc, num } from './make';

function shadeSet(n: number, k: number){return new Set(shuffle([...Array(n).keys()]).slice(0,k))}
function fracFigure(n: number, k: number){
  const kind=pick(['bar','pie','grid']);const sh=shadeSet(n,k);const on='#34479c',off='#fff';let s;
  if(kind==='bar'){
    s=`<svg viewBox="0 0 300 100" class="fig">`;const w=270/n;
    for(let i=0;i<n;i++)s+=`<rect x="${15+i*w}" y="20" width="${w}" height="60" fill="${sh.has(i)?on:off}" stroke="#1b2b5e" stroke-width="2.5"/>`;
    return s+`</svg>`}
  if(kind==='pie'){
    s=`<svg viewBox="0 0 200 200" class="fig" style="max-height:200px">`;const cx=100,cy=100,r=85;
    if(n===1)return s+`</svg>`;
    for(let i=0;i<n;i++){const a1=-Math.PI/2+i*2*Math.PI/n,a2=-Math.PI/2+(i+1)*2*Math.PI/n;
      s+=`<path d="M${cx},${cy} L${cx+r*Math.cos(a1)},${cy+r*Math.sin(a1)} A${r},${r} 0 0 1 ${cx+r*Math.cos(a2)},${cy+r*Math.sin(a2)} Z" fill="${sh.has(i)?on:off}" stroke="#1b2b5e" stroke-width="2.5"/>`}
    return s+`</svg>`}
  const cols=n<=5?n:Math.ceil(n/2),rows=Math.ceil(n/cols),cw=Math.min(60,270/cols);
  s=`<svg viewBox="0 0 300 ${rows*cw+30}" class="fig">`;
  for(let i=0;i<n;i++){const c=i%cols,r=Math.floor(i/cols);s+=`<rect x="${15+c*cw}" y="${15+r*cw}" width="${cw}" height="${cw}" fill="${sh.has(i)?on:off}" stroke="#1b2b5e" stroke-width="2.5"/>`}
  return s+`</svg>`;
}
export function qFracShape(lv: Level){
  const n=lv===1?pick([2,3,4,6]):R(2,10),k=R(1,n-1);
  return mc(`איזה שבר מתאר את החלק הצבוע?`,fr(k,n),[fr(n-k,n),fr(k,n-k),fr(n,k),fr(k,n+1)],
   `השלם מחולק ל-${n} חלקים שווים, לכן המכנה הוא ${n}.<br>צבועים ${k} חלקים, לכן המונה הוא ${k}. התשובה: ${fr(k,n)}`,{svg:fracFigure(n,k)});
}
export function qFracTerms(lv: Level){
  const d=lv===1?pick([3,4,6]):R(3,12),n=R(1,d-1),t=R(0,2);
  if(t===0)return num(`בשבר ${fr(n,d)} – מהו <b>המכנה</b>?`,d,`המכנה הוא המספר שלמטה. הוא מראה לכמה חלקים שווים חולק השלם: ${d}.`);
  if(t===1)return num(`בשבר ${fr(n,d)} – מהו <b>המונה</b>?`,n,`המונה הוא המספר שלמעלה. הוא מראה כמה חלקים לוקחים: ${n}.`);
  return num(`לכמה חלקים שווים חילקו את השלם, אם נלקחו ${n} חלקים והשבר הוא ${fr(n,d)} ?`,d,`מספר החלקים השווים בשלם הוא המכנה: ${d}.`);
}
export function qFracOfQty(lv: Level){
  const d=pick(lv===1?[2,3,4]:[2,3,4,5,6,8,10]),m=R(2,lv===1?6:9),k=R(1,d-1),T=d*m;
  return num(`כמה הם ${fr(k,d)} מתוך ${T}?`,k*m,`מחלקים ${T} ל-${d} חלקים שווים: ${eq(`${T} ÷ ${d} = ${m}`)}<br>לוקחים ${k} חלקים: ${eq(`${k} × ${m} = ${k*m}`)}`);
}
export function qFracKind(lv: Level){
  const t=R(0,2),d=lv===1?pick([2,3,4,6]):R(2,9);let h,ans;
  if(t===0){h=fr(R(1,d-1),d);ans='שבר פשוט'}
  else if(t===1){h=fr(R(d,d+7),d);ans='שבר מדומה'}
  else{h=mx(R(1,lv===1?3:6),R(1,d-1),d);ans='מספר מעורב'}
  return mc(`איזה סוג של מספר זה? ${h}`,ans,['שבר פשוט','שבר מדומה','מספר מעורב'],
   `שבר פשוט: המונה קטן מהמכנה. שבר מדומה: המונה גדול מהמכנה או שווה לו. מספר מעורב: יש בו חלק שלם ושבר.`,{fixed:true});
}
const PARTS:[number,string][]=[[2,'חצאים'],[3,'שלישים'],[4,'רבעים'],[5,'חמישיות'],[6,'שישיות'],[8,'שמיניות'],[10,'עשיריות']];
export function qWholeFrac(lv: Level){const [d,nm]=pick(lv===1?PARTS.filter(x=>[2,3,4,6].includes(x[0])):PARTS);
  return num(`כמה ${nm} יש בשלם אחד?`,d,`שלם אחד מחולק ל-${d} חלקים שווים, לכן יש בו ${d} ${nm}: ${eq(`1 = ${fr(d,d)}`)}`)}
export function qToMixed(lv: Level){
  const d=lv===1?pick([2,3,4,6]):R(2,9),w=R(1,lv===1?3:6),r=R(1,d-1),n=w*d+r;
  return mc(`הפכו את השבר המדומה למספר מעורב: ${fr(n,d)}`,mx(w,r,d),[mx(r,w,d),mx(w+1,r,d),mx(w,d-r,d),mx(Math.max(w-1,0),r,d)],
   `מחלקים את המונה במכנה: ${eq(`${n} ÷ ${d} = ${w}`)} ושארית ${r}.<br>${w} שלמים, והשארית ${r} נשארת מעל המכנה ${d}: ${mx(w,r,d)}`);
}
export function qToImproper(lv: Level){
  const d=lv===1?pick([2,3,4,6]):R(2,9),w=R(1,lv===1?3:7),r=R(1,d-1);
  return num(`הפכו את המספר המעורב לשבר מדומה: ${mx(w,r,d)} = ${fr('□',d)} . מהו המונה?`,w*d+r,
   `כל שלם הוא ${d} חלקים: ${eq(`${w} × ${d} = ${w*d}`)}<br>מוסיפים את החלקים שנשארו: ${eq(`${w*d} + ${r} = ${w*d+r}`)}<br>${fr(w*d+r,d)}`);
}
export function qImproperWhole(lv: Level){
  const d=lv===1?pick([2,3,4,6]):R(2,9),w=R(2,lv===1?4:8);
  return num(`כמה שלמים יש ב-${fr(w*d,d)} ?`,w,`${eq(`${w*d} ÷ ${d} = ${w}`)} – בדיוק ${w} שלמים, בלי שארית.`);
}
const SG=(s: string)=>`<span dir="ltr">${s}</span>`;
export function qCmpSame(lv: Level){
  const t=R(0,2);
  if(t===0){const d=lv===1?pick([3,4,6]):R(3,12);const a=R(1,d+(lv===1?0:2));let b=R(1,d+(lv===1?0:2));if(a===d&&b===d&&lv===1)b=1;if(Math.random()<.1)b=a;
    const ans=a>b?'>':a<b?'<':'=';
    return mc(`השוו בין השברים: ${eq(`${fr(a,d)} ○ ${fr(b,d)}`)}`,SG(ans),['>','<','='].map(SG),
     `כשהמכנים שווים, גדול יותר השבר שהמונה שלו גדול יותר: ${a} ${a>b?'גדול מ':a<b?'קטן מ':'שווה ל'}-${b}.`,{fixed:true})}
  if(t===1){let n: number,d1: number,d2: number;if(lv===1){do{n=R(1,2);const pool=[2,3,4,6].filter(x=>x>n);d1=pick(pool);d2=pick(pool)}while(d1===d2)}else{n=R(1,6);const mxd=12;d1=R(n+1,mxd);d2=R(n+1,mxd);if(d1===d2)d2=d1===mxd?mxd-1:d1+1}
    const ans=d1<d2?'>':'<';
    return mc(`השוו בין השברים: ${eq(`${fr(n,d1)} ○ ${fr(n,d2)}`)}`,SG(ans),['>','<','='].map(SG),
     `כשהמונים שווים, ככל שהמכנה קטן יותר – החלקים גדולים יותר, ולכן השבר גדול יותר. חלקים של ${d1<d2?d1:d2} גדולים מחלקים של ${d1<d2?d2:d1}.`,{fixed:true})}
  const d=pick(lv===1?[4,6]:[4,6,8,10,12]);let n=R(1,d-1);if(2*n===d&&Math.random()<.6)n=R(1,d-1);
  const ans=2*n>d?'>':2*n<d?'<':'=';
  return mc(`השוו בין השבר לבין חצי: ${eq(`${fr(n,d)} ○ ${fr(1,2)}`)}`,SG(ans),['>','<','='].map(SG),
   `חצי מ-${d} הוא ${d/2}. המונה ${n} ${n>d/2?'גדול מ':n<d/2?'קטן מ':'שווה ל'}-${d/2}, לכן השבר ${n>d/2?'גדול מחצי':n<d/2?'קטן מחצי':'שווה לחצי'}.`,{fixed:true});
}
export function qCmpOne(lv: Level){
  const pd=()=>lv===1?pick([3,4,6]):R(3,9);const ds=[pd(),pd(),pd(),pd()];const bigIdx=R(0,3);
  const fs=ds.map((d,i)=>i===bigIdx?fr(d+R(1,4),d):fr(R(1,d-1),d));
  const set=new Set(fs);if(set.size<4)return qCmpOne(lv);
  return mc(`איזה מהשברים גדול מ-1 (גדול משלם אחד)?`,fs[bigIdx],fs.filter((_,i)=>i!==bigIdx),
   `שבר גדול מ-1 כשהמונה שלו גדול מהמכנה. בשאר השברים המונה קטן מהמכנה.`);
}
export function qCmpMixed(lv: Level){
  const d=lv===1?pick([3,4,6]):R(3,9);const w1=R(1,lv===1?3:5),w2=Math.random()<.5?w1:R(1,lv===1?3:5);const a=R(1,d-1);let b=R(1,d-1);
  if(w1===w2&&a===b)b=a===d-1?1:a+1;
  const big=(w1*d+a)>(w2*d+b);
  return mc(`השוו: ${eq(`${mx(w1,a,d)} ○ ${mx(w2,b,d)}`)}`,SG(big?'>':'<'),['>','<','='].map(SG),
   w1!==w2?`משווים קודם את השלמים: ${w1} ${w1>w2?'גדול מ':'קטן מ'}-${w2}.`:`השלמים שווים, לכן משווים את השברים: ${a} ${a>b?'גדול מ':'קטן מ'}-${b}.`,{fixed:true});
}
export function qOrder3(lv: Level){
  const same=Math.random()<.5;const big=Math.random()<.5;
  if(same){const d=lv===1?pick([4,6]):R(5,12);const ns=shuffle([...Array(d-1).keys()].map(i=>i+1)).slice(0,3);
    const t=big?Math.max(...ns):Math.min(...ns);
    return mc(`איזה מהשברים הוא ה${big?'גדול':'קטן'} ביותר?`,fr(t,d),ns.filter(x=>x!==t).map(x=>fr(x,d)),
     `המכנים שווים, לכן משווים את המונים. ${big?'הגדול':'הקטן'} ביותר הוא ${t}.`)}
  const n=R(1,lv===1?2:5);const ds=lv===1?shuffle([2,3,4,6].filter(x=>x>n)).slice(0,3):shuffle([...Array(8).keys()].map(i=>i+n+1)).slice(0,3);
  const t=big?Math.min(...ds):Math.max(...ds);
  return mc(`איזה מהשברים הוא ה${big?'גדול':'קטן'} ביותר?`,fr(n,t),ds.filter(x=>x!==t).map(x=>fr(n,x)),
   `המונים שווים, לכן משווים את המכנים: ככל שהמכנה קטן יותר, השבר גדול יותר. ה${big?'גדול':'קטן'} ביותר הוא עם מכנה ${t}.`);
}
