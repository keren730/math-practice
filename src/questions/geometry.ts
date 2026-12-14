// Geometry: area, perimeter, angles, diagonals, sides, triangles.
import type { Level } from '../types';
import { eq } from '../lib/markup';
import { R, pick, shuffle } from '../lib/random';
import { SM, SMR } from './consts';
import { mc, num } from './make';

function rectSvg(w: number, h: number, wl: string, hl: string){
  const s=Math.min(200/w,135/h),W=w*s,H=h*s,x=(340-W)/2-10,y=(200-H)/2+10;
  let o=`<svg viewBox="0 0 340 200" class="fig"><rect x="${x}" y="${y}" width="${W}" height="${H}" fill="#e4ebf7" stroke="#2a3f8f" stroke-width="3"/>`;
  if(wl)o+=`<text x="${x+W/2}" y="${y-9}" text-anchor="middle" class="lbl">${wl}</text>`;
  if(hl)o+=`<text x="${x+W+10}" y="${y+H/2+6}" class="lbl">${hl}</text>`;
  return o+`</svg>`;
}
export function qRectAreaPer(lv: Level){
  const w=R(4,lv===1?10:15),h=R(2,w>3?w-1:3),sq=Math.random()<.2;const ww=sq?h:w,hh=h;
  const area=Math.random()<.5;
  if(area)return num(`מה שטח המלבן${sq?' (ריבוע)':''}?`,ww*hh,`שטח מלבן = אורך × רוחב:<br>${eq(`${ww} × ${hh} = ${ww*hh}`)} ${SMR}`,{unit:SMR,svg:rectSvg(ww,hh,`${ww} ${SM}`,`${hh} ${SM}`)});
  return num(`מה היקף המלבן${sq?' (ריבוע)':''}?`,2*(ww+hh),`היקף = סכום כל הצלעות = 2 × (אורך + רוחב):<br>${eq(`2 × (${ww} + ${hh}) = ${2*(ww+hh)}`)} ${SM}`,{unit:SM,svg:rectSvg(ww,hh,`${ww} ${SM}`,`${hh} ${SM}`)});
}
export function qSquare(lv: Level){
  const a=R(3,lv===1?9:14),per=Math.random()<.5;
  return num(per?`לריבוע צלע באורך ${a} ${SM}. מה ההיקף שלו?`:`לריבוע צלע באורך ${a} ${SM}. מה השטח שלו?`,per?4*a:a*a,
   per?`בריבוע ארבע צלעות שוות: ${eq(`4 × ${a} = ${4*a}`)}`:`שטח ריבוע = צלע × צלע: ${eq(`${a} × ${a} = ${a*a}`)}`,{unit:per?SM:SMR,svg:rectSvg(a,a,`${a} ${SM}`,'')});
}
export function qMissingSide(lv: Level){
  const w=R(4,lv===1?10:14),h=R(2,lv===1?8:12);
  if(Math.random()<.5){const P=2*(w+h);
    return num(`היקף המלבן הוא ${P} ${SM}. אורך אחת הצלעות הוא ${w} ${SM}. מהו אורך הצלע הסמוכה לה?`,h,
     `חצי היקף = אורך + רוחב: ${eq(`${P} ÷ 2 = ${P/2}`)}<br>הצלע החסרה: ${eq(`${P/2} − ${w} = ${h}`)}`,{unit:SM,svg:rectSvg(w,h,`${w} ${SM}`,'?')})}
  const A=w*h;
  return num(`שטח המלבן הוא ${A} ${SMR}. אורך אחת הצלעות הוא ${w} ${SM}. מהו אורך הצלע הסמוכה לה?`,h,
   `שטח = אורך × רוחב, לכן הצלע החסרה היא שטח ÷ הצלע הידועה:<br>${eq(`${A} ÷ ${w} = ${h}`)}`,{unit:SM,svg:rectSvg(w,h,`${w} ${SM}`,'?')});
}
function twoRects(a: number[], b: number[]){
  const s=Math.min(11,150/Math.max(a[0],a[1],b[0],b[1]));let o=`<svg viewBox="0 0 480 200" class="fig">`;
  ([[a,30,'א'],[b,270,'ב']] as [number[],number,string][]).forEach(([r,x0,nm])=>{const W=r[0]*s,H=r[1]*s,y=40;
    o+=`<rect x="${x0}" y="${y}" width="${W}" height="${H}" fill="#e4ebf7" stroke="#2a3f8f" stroke-width="3"/><text x="${x0+W/2}" y="${y-8}" text-anchor="middle" class="lbl">${r[0]} ${SM}</text><text x="${x0+W+8}" y="${y+H/2+6}" class="lbl">${r[1]} ${SM}</text><text x="${x0+W/2}" y="${y+H/2+8}" text-anchor="middle" font-size="22" font-weight="800" style="fill:#2a3f8f">${nm}</text>`});
  return o+`</svg>`;
}
export function qCmpAreas(lv: Level){
  let a,b;
  if(lv!==1&&Math.random()<.5){const P=R(10,15);a=[R(2,P-2),0];a[1]=P-a[0];b=[R(2,P-2),0];b[1]=P-b[0];
    if(a[0]*a[1]===b[0]*b[1]){b=[P-1,1];}
    const A=a[0]*a[1],B=b[0]*b[1];
    return mc(`לשני המלבנים אותו היקף (${2*P} ${SM}). לאיזה מלבן שטח גדול יותר?`,A>B?'מלבן א':'מלבן ב',[A>B?'מלבן ב':'מלבן א','השטחים שווים'],
     `מחשבים שטח: מלבן א: ${eq(`${a[0]} × ${a[1]} = ${A}`)} , מלבן ב: ${eq(`${b[0]} × ${b[1]} = ${B}`)}.<br>לכן שטחו של מלבן ${A>B?'א':'ב'} גדול יותר. (למלבנים בעלי אותו היקף – ככל שהמלבן קרוב יותר לריבוע, שטחו גדול יותר.)`,{svg:twoRects(a,b)})}
  a=[R(3,14),R(2,10)];b=[R(3,14),R(2,10)];
  if(Math.random()<.2){b=[a[1],a[0]]}
  const A=a[0]*a[1],B=b[0]*b[1];const ans=A>B?'מלבן א':A<B?'מלבן ב':'השטחים שווים';
  return mc(`לאיזה מלבן יש שטח גדול יותר?`,ans,['מלבן א','מלבן ב','השטחים שווים'],
   `מלבן א: ${eq(`${a[0]} × ${a[1]} = ${A}`)} ${SMR}<br>מלבן ב: ${eq(`${b[0]} × ${b[1]} = ${B}`)} ${SMR}`,{svg:twoRects(a,b),fixed:false});
}
function gridShape(){
  const w1=R(4,8),h1=R(2,3),w2=R(2,w1-1),h2=R(h1+1,h1+4);const cells=new Set<string>();
  for(let y=0;y<h1;y++)for(let x=0;x<w1;x++)cells.add(x+','+y);
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++)cells.add(x+','+y);
  const has=(x: number, y: number)=>cells.has(x+','+y);let per=0;
  cells.forEach(c=>{const [x,y]=c.split(',').map(Number);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy])=>{if(!has(x+dx,y+dy))per++})});
  const u=26,W=w1*u+20,H=h2*u+20;let s=`<svg viewBox="0 0 ${W} ${H}" class="fig" style="max-height:220px">`;
  cells.forEach(c=>{const [x,y]=c.split(',').map(Number);s+=`<rect x="${10+x*u}" y="${10+y*u}" width="${u}" height="${u}" fill="#c9d4ee" stroke="#6e82c2" stroke-width="1"/>`});
  cells.forEach(c=>{const [x,y]=c.split(',').map(Number);const X=10+x*u,Y=10+y*u;
    if(!has(x,y-1))s+=`<line x1="${X}" y1="${Y}" x2="${X+u}" y2="${Y}" stroke="#1b2b5e" stroke-width="3.5"/>`;
    if(!has(x,y+1))s+=`<line x1="${X}" y1="${Y+u}" x2="${X+u}" y2="${Y+u}" stroke="#1b2b5e" stroke-width="3.5"/>`;
    if(!has(x-1,y))s+=`<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y+u}" stroke="#1b2b5e" stroke-width="3.5"/>`;
    if(!has(x+1,y))s+=`<line x1="${X+u}" y1="${Y}" x2="${X+u}" y2="${Y+u}" stroke="#1b2b5e" stroke-width="3.5"/>`});
  return {svg:s+`</svg>`,area:cells.size,per,w1,h1,w2,h2};
}
export function qGrid(lv: Level){
  const g=gridShape();
  if(Math.random()<.5)return num(`כל משבצת היא ריבוע ששטחו 1 ${SMR} (צלע של 1 ${SM}). מה שטח הצורה?`,g.area,`סופרים את כל המשבצות הצבועות (אפשר לפצל למלבנים): ${eq(`${g.w1} × ${g.h1} + ${g.w2} × ${g.h2-g.h1} = ${g.w1*g.h1} + ${g.w2*(g.h2-g.h1)} = ${g.area}`)}`,{unit:SMR,svg:g.svg});
  return num(`כל צלע של משבצת היא 1 ${SM}. מה היקף הצורה (אורך הקו העבה סביבה)?`,g.per,`סופרים את צלעות המשבצות שבקו החיצוני העבה: ${g.per} ${SM}.<br>בדיקה: בצורה כזו ההיקף שווה להיקף המלבן שעוטף אותה: ${eq(`2 × (${g.w1} + ${g.h2}) = ${g.per}`)}`,{unit:SM,svg:g.svg});
}
export function qGarden(lv: Level){
  const a=R(6,lv===1?15:30),b=R(3,a-1);
  if(Math.random()<.5)return num(`בגינה מלבנית שאורכה ${a} מטרים ורוחבה ${b} מטרים רוצים להציב גדר מסביב לכל הגינה. כמה מטרים של גדר צריך?`,2*(a+b),`גדר מסביב = היקף: ${eq(`2 × (${a} + ${b}) = ${2*(a+b)}`)}`,{unit:'מטרים'});
  return num(`רצפה מלבנית באורך ${a} מטרים וברוחב ${b} מטרים רוצים לכסות באריחים של מטר על מטר. כמה אריחים צריך?`,a*b,`כל אריח הוא מטר רבוע אחד, לכן מחשבים שטח: ${eq(`${a} × ${b} = ${a*b}`)}`,{unit:'אריחים'});
}
const HL=['א','ב','ג','ד','ה','ו'];
function fitPts(pts: number[][]){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const minx=Math.min(...xs),maxx=Math.max(...xs),miny=Math.min(...ys),maxy=Math.max(...ys);
  const sc=125/Math.max(maxx-minx,maxy-miny);const cx=(minx+maxx)/2,cy=(miny+maxy)/2;
  return pts.map(p=>[100+(p[0]-cx)*sc,100+(p[1]-cy)*sc]);
}
function polySvg(pts0: number[][], labels = true){
  const pts=fitPts(pts0);const cx=pts.reduce((a,p)=>a+p[0],0)/pts.length,cy=pts.reduce((a,p)=>a+p[1],0)/pts.length;
  let s=`<svg viewBox="0 0 200 200" class="fig" style="max-height:210px"><polygon points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="#e4ebf7" stroke="#2a3f8f" stroke-width="3" stroke-linejoin="round"/>`;
  pts.forEach((p,i)=>{s+=`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.5" fill="#1b2b5e"/>`;
    if(labels){const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;s+=`<text x="${(p[0]+dx/l*15).toFixed(1)}" y="${(p[1]+dy/l*15+6).toFixed(1)}" text-anchor="middle" font-size="19" font-weight="800">${HL[i]}</text>`}});
  return s+`</svg>`;
}
function regPoly(n: number, rot: number){return Array.from({length:n},(_,i)=>{const t=rot+i*2*Math.PI/n;return [100+70*Math.cos(t),100+70*Math.sin(t)]})}
function irregPoly(n: number){const rot=Math.random()*6.28,gap=2*Math.PI/n;
  return Array.from({length:n},(_,i)=>{const t=rot+i*gap+(Math.random()-.5)*.55*gap;return [100+70*Math.cos(t),100+70*Math.sin(t)]})}
const SHAPES=[
 {name:'מלבן',pts:[[30,55],[170,55],[170,145],[30,145]],par:2,right:4,sides:4},
 {name:'ריבוע',pts:[[55,30],[155,30],[155,130],[55,130]],par:2,right:4,sides:4},
 {name:'מקבילית',pts:[[60,50],[190,50],[140,150],[10,150]],par:2,right:0,sides:4},
 {name:'מעוין',pts:[[100,20],[170,100],[100,180],[30,100]],par:2,right:0,sides:4},
 {name:'טרפז',pts:[[65,50],[135,50],[190,150],[10,150]],par:1,right:0,sides:4},
 {name:'טרפז ישר זווית',pts:[[30,50],[120,50],[180,150],[30,150]],par:1,right:2,sides:4},
 {name:'משולש',pts:[[100,30],[180,150],[20,150]],par:0,right:0,sides:3},
 {name:'משולש ישר זווית',pts:[[40,40],[40,150],[170,150]],par:0,right:1,sides:3},
 {name:'משושה',pts:regPoly(6,0),par:3,right:0,sides:6}
];
function shapeSvg(s: {pts: number[][]}, labels = false){const flip=Math.random()<.5;return polySvg(flip?s.pts.map(p=>[200-p[0],p[1]]):s.pts,labels)}
export function qShapeProp(lv: Level){
  const s=pick(SHAPES),t=R(0,3);
  if(t===0)return num(`כמה זוגות של צלעות מקבילות יש בצורה?`,s.par,
   s.par===0?`בצורה הזו אין אף זוג צלעות מקבילות (צלעות מקבילות לעולם לא נפגשות).`:`צלעות מקבילות הן צלעות שנמצאות באותו כיוון ולעולם לא נפגשות. ב${s.name} יש ${s.par} זוגות כאלה.`,{svg:shapeSvg(s)});
  if(t===1)return num(`כמה זוויות ישרות (90 מעלות) יש בצורה?`,s.right,s.right===0?`אין בצורה הזו אף זווית ישרה.`:`ב${s.name} יש ${s.right} זוויות ישרות.`,{svg:shapeSvg(s)});
  if(t===2)return num(`כמה צלעות יש בצורה?`,s.sides,`סופרים את הקטעים שמקיפים את הצורה: ${s.sides} צלעות (וגם ${s.sides} קודקודים).`,{svg:shapeSvg(s)});
  return mc(`איזו צורה זו?`,s.name,SHAPES.filter(x=>x.name!==s.name&&Math.abs(x.sides-s.sides)<=0).map(x=>x.name).concat(shuffle(SHAPES.map(x=>x.name)).filter(n=>n!==s.name)),
   `זו ${s.name}: ${s.sides} צלעות, ${s.par===0?'בלי צלעות מקבילות':s.par+' זוגות צלעות מקבילות'}${s.right?` ו-${s.right} זוויות ישרות`:''}.`,{svg:shapeSvg(s)});
}
export function qDiagonals(lv: Level){
  const n=pick(lv===1?[3,4,4,5]:[3,4,4,5,5,6]),names:Record<number,string>={3:'משולש',4:'מרובע',5:'מחומש',6:'משושה'};
  const pts=Math.random()<.5?regPoly(n,Math.random()*6.28):irregPoly(n);
  if(Math.random()<.65)return num(`כמה אלכסונים אפשר לשרטט ב${names[n]}? (אלכסון מחבר שני קודקודים שאינם סמוכים)`,n*(n-3)/2,
   n===3?`במשולש כל שני קודקודים סמוכים, לכן אין אלכסונים.`:`מכל קודקוד יוצאים ${n-3} אלכסונים. ${n} קודקודים × ${n-3} = ${n*(n-3)}, ואז מחלקים ב-2 כי כל אלכסון נספר פעמיים: ${n*(n-3)/2}.`,{svg:polySvg(pts)});
  return num(`כמה אלכסונים יוצאים מקודקוד אחד ב${names[n]}?`,n-3,`מקודקוד אחד אפשר לחבר לכל הקודקודים חוץ מעצמו ומשני השכנים שלו: ${eq(`${n} − 3 = ${n-3}`)}`,{svg:polySvg(pts)});
}
function angleSvg(th: number){
  const rot=pick([0,0,20,45,160,200,300])*Math.PI/180,cx=100,cy=110,L=78,r=24;
  const p1=[cx+L*Math.cos(-rot),cy+L*Math.sin(-rot)],a2=-rot-th*Math.PI/180,p2=[cx+L*Math.cos(a2),cy+L*Math.sin(a2)];
  const q1=[cx+r*Math.cos(-rot),cy+r*Math.sin(-rot)],q2=[cx+r*Math.cos(a2),cy+r*Math.sin(a2)];
  return `<svg viewBox="0 0 200 200" class="fig" style="max-height:210px"><line x1="${cx}" y1="${cy}" x2="${p1[0].toFixed(1)}" y2="${p1[1].toFixed(1)}" stroke="#2a3f8f" stroke-width="4" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${p2[0].toFixed(1)}" y2="${p2[1].toFixed(1)}" stroke="#2a3f8f" stroke-width="4" stroke-linecap="round"/><path d="M${q1[0].toFixed(1)},${q1[1].toFixed(1)} A${r},${r} 0 0 0 ${q2[0].toFixed(1)},${q2[1].toFixed(1)}" fill="none" stroke="#c23b2e" stroke-width="3"/></svg>`;
}
export function qAngle(lv: Level){
  const k=pick(['חדה','ישרה','קהה']);const th=k==='חדה'?R(25,70):k==='ישרה'?90:R(112,160);
  return mc(`איזו זווית זו?`,`זווית ${k}`,['זווית חדה','זווית ישרה','זווית קהה'],
   `זווית חדה קטנה מ-90 מעלות, זווית ישרה שווה ל-90 מעלות (פינה של ריבוע), וזווית קהה גדולה מ-90 מעלות. זו זווית ${k}.`,{svg:angleSvg(th),fixed:true});
}
function sideSvg(par: boolean){
  const pts=par?[[60,45],[190,45],[140,150],[10,150]]:[[30,45],[170,45],[170,150],[30,150]];
  let s=`<svg viewBox="0 0 200 200" class="fig" style="max-height:210px"><polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="#e4ebf7" stroke="#2a3f8f" stroke-width="3"/>`;
  const off=[[-14,-8],[14,-8],[14,22],[-14,22]];
  pts.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#1b2b5e"/><text x="${p[0]+off[i][0]}" y="${p[1]+off[i][1]}" text-anchor="middle" font-size="19" font-weight="800">${HL[i]}</text>`});
  return s+`</svg>`;
}
export function qSides(lv: Level){
  const par=Math.random()<.5,shape=par?'המקבילית':'המלבן';const sides=['אב','בג','גד','דא'];const i=R(0,3);const S=sides[i];
  const opp=sides[(i+2)%4],adj1=sides[(i+1)%4],adj2=sides[(i+3)%4];const diag=['אג','בד'];
  const t=R(0,2);
  if(t===0)return mc(`ב${shape} אבגד – איזו צלע <b>נגדית</b> לצלע <span class="sd">${S}</span> ?`,`<span class="sd">${opp}</span>`,[adj1,adj2,diag[0]].map(x=>`<span class="sd">${x}</span>`),
    `צלע נגדית היא הצלע שנמצאת מול הצלע הנתונה, ולא נוגעת בה. מול ${S} נמצאת ${opp}.`,{svg:sideSvg(par)});
  if(t===1)return mc(`ב${shape} אבגד – איזו צלע <b>מקבילה</b> לצלע <span class="sd">${S}</span> ?`,`<span class="sd">${opp}</span>`,[adj1,adj2,diag[1]].map(x=>`<span class="sd">${x}</span>`),
    `בצורה הזו הצלעות הנגדיות מקבילות זו לזו. הצלע המקבילה ל-${S} היא ${opp}.`,{svg:sideSvg(par)});
  const adj=pick([adj1,adj2]);
  return mc(`ב${shape} אבגד – איזו צלע <b>סמוכה</b> לצלע <span class="sd">${S}</span> ?`,`<span class="sd">${adj}</span>`,[opp,diag[0],diag[1]].map(x=>`<span class="sd">${x}</span>`),
    `צלעות סמוכות נפגשות באותו קודקוד. הצלע ${adj} נפגשת עם ${S} בקודקוד משותף. (${opp} היא צלע נגדית, ו-${diag[0]} ו-${diag[1]} הם אלכסונים ולא צלעות.)`,{svg:sideSvg(par)});
}
export function qDiagName(lv: Level){
  const par=Math.random()<.5;const sides=['אב','בג','גד','דא'];const d=pick(['אג','בד']);
  return mc(`איזה מהקטעים הוא <b>אלכסון</b> במרובע אבגד?`,`<span class="sd">${d}</span>`,sides.map(x=>`<span class="sd">${x}</span>`).slice(0,3),
   `אלכסון מחבר שני קודקודים שאינם סמוכים. ${d} מחבר בין שני קודקודים מנוגדים. האחרים הם צלעות.`,{svg:sideSvg(par)});
}
function lShapeSvg(W: number, H: number, cw: number, ch: number){
  const s=Math.min(230/W,150/H),w=W*s,h=H*s,x=55,y=35,c=cw*s,d=ch*s;
  let o=`<svg viewBox="0 0 340 220" class="fig"><polygon points="${x},${y} ${x+w-c},${y} ${x+w-c},${y+d} ${x+w},${y+d} ${x+w},${y+h} ${x},${y+h}" fill="#e4ebf7" stroke="#2a3f8f" stroke-width="3" stroke-linejoin="round"/>`;
  o+=`<text x="${x+w/2}" y="${y+h+24}" text-anchor="middle" class="lbl">${W} ${SM}</text>`;
  o+=`<text x="${x-8}" y="${y+h/2+6}" text-anchor="end" class="lbl">${H} ${SM}</text>`;
  o+=`<text x="${x+w-c/2}" y="${y+d-8}" text-anchor="middle" class="lbl">${cw} ${SM}</text>`;
  o+=`<text x="${x+w-c-8}" y="${y+d/2+6}" text-anchor="end" class="lbl">${ch} ${SM}</text>`;
  return o+`</svg>`;
}
export function qLShape(lv: Level){
  const W=R(6,lv===1?10:14),H=R(5,lv===1?8:11),cw=R(2,W-3),ch=R(2,H-2);
  const svg=lShapeSvg(W,H,cw,ch);
  if(Math.random()<.5)return num(`מה שטח הצורה? (כל הזוויות בצורה ישרות)`,W*H-cw*ch,
   `אפשר להשלים למלבן גדול ולחסר את החלק החסר:<br>${eq(`${W} × ${H} = ${W*H}`)} , ${eq(`${cw} × ${ch} = ${cw*ch}`)}<br>${eq(`${W*H} − ${cw*ch} = ${W*H-cw*ch}`)} ${SMR}`,{unit:SMR,svg});
  return num(`מה היקף הצורה? (כל הזוויות בצורה ישרות)`,2*(W+H),
   `מחברים את כל הצלעות: ${eq(`${W-cw} + ${ch} + ${cw} + ${H-ch} + ${W} + ${H} = ${2*(W+H)}`)}<br>שימו לב: ההיקף שווה להיקף המלבן שעוטף את הצורה: ${eq(`2 × (${W} + ${H}) = ${2*(W+H)}`)} ${SM}`,{unit:SM,svg});
}
export function qPerimExpr(lv: Level){
  const w=R(4,9),h=R(2,w-1);
  const ok=pick([`2 × (${w} + ${h})`,`${w} + ${h} + ${w} + ${h}`,`2 × ${w} + 2 × ${h}`]);
  const bad=[`${w} × ${h}`,`${w} + ${h}`,`${w} × ${h} × 2`,`${w} + ${h} × 2`];
  return mc(`למלבן אורך ${w} ${SM} ורוחב ${h} ${SM}. איזה תרגיל מחשב את <b>ההיקף</b> שלו?`,eq(ok),bad.map(eq),
   `היקף הוא סכום כל ארבע הצלעות: ${eq(`${w} + ${h} + ${w} + ${h} = ${2*(w+h)}`)}. אפשר גם ${eq(`2 × (${w} + ${h})`)}.<br>התרגיל ${eq(`${w} × ${h}`)} מחשב שטח, לא היקף.`,{svg:rectSvg(w,h,`${w} ${SM}`,`${h} ${SM}`)});
}
export function qSameArea(lv: Level){
  const A=pick([12,16,18,24,30,36]);
  const pairs=[];for(let a=2;a<=15;a++){if(A%a===0&&A/a>=2&&A/a<=a)pairs.push([a,A/a])}
  const [p,q]=shuffle(pairs).slice(0,2);const a=p,b=q;
  const Pa=2*(a[0]+a[1]),Pb=2*(b[0]+b[1]);
  return mc(`לשני המלבנים אותו שטח (${A} ${SMR}). לאיזה מלבן ההיקף גדול יותר?`,Pa>Pb?'מלבן א':'מלבן ב',[Pa>Pb?'מלבן ב':'מלבן א','ההיקפים שווים'],
   `מלבן א: ${eq(`2 × (${a[0]} + ${a[1]}) = ${Pa}`)} ${SM}<br>מלבן ב: ${eq(`2 × (${b[0]} + ${b[1]}) = ${Pb}`)} ${SM}<br>גם כששטח המלבנים שווה, ההיקפים יכולים להיות שונים.`,{svg:twoRects(a,b)});
}
function triAngles(P: number[][]){return P.map((p,i)=>{const a=P[(i+1)%3],b=P[(i+2)%3];const u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]];
  return Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)))*180/Math.PI})}
function triSvg(P0: number[][], o: {right?: boolean; lens?: number[]} = {}){
  const P=fitPts(P0);const cx=(P[0][0]+P[1][0]+P[2][0])/3,cy=(P[0][1]+P[1][1]+P[2][1])/3;
  let s=`<svg viewBox="0 0 200 200" class="fig" style="max-height:210px"><polygon points="${P.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="#e4ebf7" stroke="#2a3f8f" stroke-width="3" stroke-linejoin="round"/>`;
  if(o.right){const p=P[0],u=[P[1][0]-p[0],P[1][1]-p[1]],v=[P[2][0]-p[0],P[2][1]-p[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),k=12;
    const a=[p[0]+u[0]/lu*k,p[1]+u[1]/lu*k],b=[p[0]+v[0]/lv*k,p[1]+v[1]/lv*k],c=[a[0]+v[0]/lv*k,a[1]+v[1]/lv*k];
    s+=`<polyline points="${a.join(',')} ${c.join(',')} ${b.join(',')}" fill="none" stroke="#c23b2e" stroke-width="2.5"/>`}
  if(o.lens){for(let i=0;i<3;i++){const a=P[i],b=P[(i+1)%3];const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;const dx=mx-cx,dy=my-cy,l=Math.hypot(dx,dy)||1;
    s+=`<text x="${(mx+dx/l*14).toFixed(1)}" y="${(my+dy/l*14+6).toFixed(1)}" text-anchor="middle" font-size="18" font-weight="800">${o.lens[i]}</text>`}}
  return s+`</svg>`;
}
export function qTriAngle(lv: Level){
  const kind=pick(['ישר','חד','קהה']);const fb:Record<string,number[][]>={ישר:[[0,0],[120,0],[0,90]],חד:[[0,0],[120,0],[60,100]],קהה:[[0,0],[120,0],[-40,70]]};
  let P: number[][] | null=null;
  for(let i=0;i<300&&!P;i++){
    const T=kind==='ישר'?[[0,0],[R(90,150),0],[0,R(60,120)]]:[[0,0],[R(110,150),0],[R(-60,150),R(60,110)]];
    const ang=triAngles(T),mx=Math.max(...ang),mn=Math.min(...ang);
    if(mn>20&&(kind==='ישר'||(kind==='חד'?mx<85:mx>100)))P=T;
  }
  P=P||fb[kind];
  const th=Math.random()*6.28,fl=Math.random()<.5?-1:1;
  const Q=P.map(p=>[(p[0]*Math.cos(th)-p[1]*Math.sin(th))*fl,p[0]*Math.sin(th)+p[1]*Math.cos(th)]);
  const nm:Record<string,string>={ישר:'משולש ישר זווית',חד:'משולש חד זוויות',קהה:'משולש קהה זווית'};
  return mc(`איזה משולש זה, לפי הזוויות שלו?`,nm[kind],Object.values(nm).filter(x=>x!==nm[kind]),
   `משולש ישר זווית: יש בו זווית ישרה אחת (90 מעלות). משולש קהה זווית: יש בו זווית קהה אחת (גדולה מ-90). משולש חד זוויות: כל שלוש הזוויות חדות (קטנות מ-90).<br>זה ${nm[kind]}.`,{svg:triSvg(Q,{right:kind==='ישר'}),fixed:true});
}
export function qTriSides(lv: Level){
  const kind=pick(['שווה צלעות','שווה שוקיים','שונה צלעות']);let S;
  if(kind==='שווה צלעות'){const a=R(3,8);S=[a,a,a]}
  else if(kind==='שווה שוקיים'){const a=R(3,8);let b=R(2,2*a-1);if(b===a)b=a-1;S=shuffle([a,a,b])}
  else{const a=R(3,6),b=a+R(1,2),c=b+R(1,2);S=shuffle([a,b,c])}
  const [x,y,z]=S;const cx=(y*y+z*z-x*x)/(2*z),cy=Math.sqrt(Math.max(y*y-cx*cx,0.01));
  const P=[[0,0],[z,0],[cx,-cy]];
  const nm=['משולש שווה צלעות','משולש שווה שוקיים','משולש שונה צלעות'];const ans='משולש '+kind;
  return mc(`אורכי הצלעות כתובים בס״מ. איזה משולש זה, לפי אורכי הצלעות?`,ans,nm.filter(n=>n!==ans),
   `משולש שווה צלעות: שלוש הצלעות שוות. משולש שווה שוקיים: שתי צלעות שוות והשלישית שונה. משולש שונה צלעות: כל הצלעות שונות באורכן.<br>כאן הצלעות הן ${eq(S.join(' , '))}, לכן זה ${ans}.`,{svg:triSvg(P,{lens:[z,x,y]}),fixed:true});
}
