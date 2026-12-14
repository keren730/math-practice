// The class tab: join or create a class, the live board with podium and ranks, leaving.
import { ST, SCREEN, setInvite, INVITE } from '../state.js';
import { CLOUD_ON } from '../config.js';
import { saveST, getName } from '../storage.js';
import { CLASS_RE, normClass, inviteUrl, memberDoc, rankBoard, tierOf, weekKeyOf } from '../model/classboard.js';
import { classPush, fs, startBoard, stopBoard, board } from '../cloud.js';
import { esc, cleanName } from '../lib/format.js';
import { newCode } from '../lib/random.js';
import { app, navHtml, hist, route, registerViews } from './shell.js';
import { CROWN } from './icons.js';

let BOARD_SIG = '';
function paintBoard(){
  const { list: BOARD, status: BOARD_ST } = board();
  if(SCREEN!=='class')return;const el=document.getElementById('board');if(!el)return;
  if(BOARD_ST==='err'){el.innerHTML='<p class="fbtext">לא הצלחנו לטעון את הלוח. בדקו את החיבור לאינטרנט.</p>';return}
  if(BOARD_ST==='wait'&&!BOARD.length){el.innerHTML='<p class="fbtext">טוענים את הלוח…</p>';return}
  const now=new Date(),wk=weekKeyOf(now),mine={id:ST.mid,...memberDoc(ST,now)};
  const list=rankBoard([...BOARD.filter(m=>m.id!==ST.mid),mine],wk),me=list.findIndex(m=>m.id===ST.mid),w=list[me].w,tr=tierOf(w);
  let msg;
  if(list.length===1)msg='אתם לבד בכיתה בינתיים. שלחו את קישור ההזמנה לחברים כדי להתחיל להתחרות!';
  else if(me===0)msg=list[1].w===w?`שווים בנקודות עם ${esc(list[1].n)}! עוד תשובה נכונה והכתר שלכם`:'אתם במקום הראשון! שימרו על הכתר';
  else{const up=list[me-1],gap=up.w-w;msg=gap>0?`עוד ${gap+1} נקודות כדי לעקוף את ${esc(up.n)}`:`שווים בנקודות עם ${esc(up.n)}! עוד תשובה נכונה ועוקפים`}
  const col=(m,r)=>`<div class="pcol p${r+1} ${m.id===ST.mid?'me':''}">${r===0?CROWN:''}<div class="nick">${esc(m.n)}</div><div class="pts">${m.w} נק׳</div><div class="pblock">${r+1}</div></div>`;
  const pod=[1,0,2].filter(r=>list[r]).map(r=>col(list[r],r)).join('');
  const sig=JSON.stringify([msg,tr.name,w,list.map(m=>[m.id,m.n,m.w,m.a,m.s])]);
  if(sig===BOARD_SIG)return;            /* לא השתנה כלום: לא מציירים מחדש */
  el.classList.toggle('still',BOARD_SIG!=='');BOARD_SIG=sig; /* האנימציה רק בציור הראשון */
  el.innerHTML=`<div class="mystat"><div class="tier">הדרגה שלי: ${tr.name}</div><div class="msg">${msg}</div><div class="tierbar"><i style="width:${tr.pct}%"></i></div><small class="hint">${w} נקודות השבוע · ${tr.next?`עוד ${tr.need} לדרגת ${tr.next}`:'זו הדרגה הגבוהה ביותר!'}</small></div>
  <div class="podium">${pod}</div>
  ${list.slice(3).map((m,i)=>`<div class="brow ${m.id===ST.mid?'me':''}"><span class="rk">${i+4}</span><span class="nm">${esc(m.n)}<small>${m.a}% נכון${m.s>1?` · רצף ${m.s} ימים`:''}</small></span><span class="bp">${m.w}</span></div>`).join('')}`;
}
function classView(){
  if(!CLOUD_ON()){app().innerHTML=`<div class="screen"><header class="appbar"><h2><span class="mk">הכיתה שלי</span></h2></header><div class="sbody"><p class="fbtext">לוח הכיתה זמין כשהאתר מחובר לענן.</p></div>${navHtml('class')}</div>`;return}
  if(!ST.cls)return joinView();
  const shown=/^[a-z2-9]{8}$/.test(ST.cls)?ST.cls.slice(0,4)+'-'+ST.cls.slice(4):ST.cls;
  app().innerHTML=`<div class="screen"><header class="appbar"><h2><span class="mk">הכיתה שלי</span></h2><button class="chip" data-copy="${esc(ST.cls)}"><b>קוד הכיתה</b><span dir="auto" class="code">${esc(shown)}</span></button></header>
  <div class="sbody"><div class="invite"><span>הזמינו חברים לכיתה<small>הקישור מצרף חברים לכיתה בלחיצה אחת.</small></span><button class="btn" data-copy="${esc(inviteUrl(location.href.split('#')[0].split('?')[0],ST.cls))}"><span>העתקת קישור הזמנה</span></button></div><div id="board"></div><p class="pnote">הנקודות מתאפסות בכל יום ראשון. תשובה נכונה = נקודה, ובאתגר = 2 נקודות. הקישור שלמעלה מצרף חברים לכיתה בלחיצה אחת.<br><button class="link" data-act="leaveclass">עזיבת הכיתה</button></p></div>${navHtml('class')}</div>`;
  BOARD_SIG='';paintBoard();startBoard(paintBoard);
}
function joinView(){
  app().innerHTML=`<div class="screen"><header class="appbar"><h2><span class="mk">הכיתה שלי</span></h2></header><div class="sbody">
  <div class="classhero">${CROWN}<p>מי מתרגל הכי הרבה השבוע? מצטרפים לכיתה ומתחרים בכיף על הכתר.</p></div>
  <div class="field"><label for="cn">הכינוי שלי בלוח</label><input id="cn" class="nameIn small" maxlength="16" autocomplete="off" value="${esc(getName())}"><small class="hint">מומלץ כינוי, לא שם מלא. הכינוי והנקודות השבועיות יופיעו לכל מי שבכיתה, ואפשר לעזוב בכל רגע.</small></div>
  <div class="field"><label for="cc">קוד הכיתה</label><div class="inrow"><input id="cc" class="nameIn small" dir="auto" maxlength="24" autocomplete="off" autocapitalize="none" placeholder="למשל: ד2נבו"><button class="btn" data-act="joinclass"><span>הצטרפות</span></button></div><small id="cerr" class="hint err"></small><small class="hint">יש כבר קוד? מקלידים ולוחצים הצטרפות. רוצים כיתה חדשה? אפשר לבחור קוד משלכם (4 עד 20 אותיות וספרות) וללחוץ ״יצירת כיתה חדשה״, או להשאיר ריק לקוד אקראי. קוד קצר קל לניחוש, וכל מי שינחש אותו יראה את הלוח.</small></div>
  <div class="or">או</div><button class="btn big wide alt" data-act="createclass">יצירת כיתה חדשה</button></div>${navHtml('class')}</div>`;
}
export async function acceptInvite(nick){ /* מצטרפים לכיתה מההזמנה (אם אין עדיין כיתה כזו, זה יוצר אותה) */
  const code=INVITE,old=ST.cls,mid=ST.mid;setInvite('');
  if(old&&mid&&old!==code){const f=await fs();if(f){try{await f.deleteDoc(f.doc(f.db,'classes',old,'members',mid))}catch(e){}}}
  hist('replace',{s:'class'});enterClass(code,nick);
}
function enterClass(code,nick){ST.cls=code;ST.mid=ST.mid||newCode();ST.name=nick;saveST();classPush(true);route('class')}

// Buttons of the class tab, merged into the action table in actions.js.
export const classActions = {
  async joinclass(v,a){
    const cn=document.getElementById('cn'),nick=cleanName(cn.value),code=normClass(document.getElementById('cc').value),err=document.getElementById('cerr');
    const bad=t=>{err.textContent=t};
    if(!nick){cn.focus();return bad('איך נקרא לכם בלוח? כתבו כינוי')}
    if(!CLASS_RE.test(code))return bad('הקוד הוא 4 עד 20 אותיות וספרות. בדקו שהקלדתם אותו נכון');
    bad('בודקים…');const f=await fs();if(!f)return bad('אין חיבור לענן כרגע. נסו שוב בעוד רגע');
    try{const sn=await f.getDocs(f.query(f.collection(f.db,'classes',code,'members'),f.limit(1)));if(sn.empty)return bad('לא מצאנו כיתה עם הקוד הזה')}catch(e){return bad('לא הצלחנו לבדוק את הקוד. נסו שוב')}
    enterClass(code,nick);
  },
  async createclass(){
    const cn=document.getElementById('cn'),nick=cleanName(cn.value),raw=document.getElementById('cc').value,err=document.getElementById('cerr'),bad=t=>{err.textContent=t};
    if(!nick){cn.focus();return bad('איך נקרא לכם בלוח? כתבו כינוי')}
    let code=normClass(raw);
    if(!raw.trim())code=newCode().slice(0,8);
    else{
      if(!CLASS_RE.test(code))return bad('הקוד הוא 4 עד 20 אותיות וספרות');
      bad('בודקים…');const f=await fs();if(!f)return bad('אין חיבור לענן כרגע. נסו שוב בעוד רגע');
      try{const sn=await f.getDocs(f.query(f.collection(f.db,'classes',code,'members'),f.limit(1)));if(!sn.empty)return bad('כבר קיימת כיתה עם הקוד הזה. אם היא שלכם, לחצו על הצטרפות')}catch(e){return bad('לא הצלחנו לבדוק את הקוד. נסו שוב')}
    }
    enterClass(code,nick);
  },
  async leaveclass(){
    if(!confirm('לעזוב את הכיתה? הכינוי והנקודות שלכם יימחקו מהלוח.'))return;
    const cls=ST.cls,mid=ST.mid;ST.cls='';stopBoard();saveST();const f=await fs();
    if(f&&cls&&mid){try{await f.deleteDoc(f.doc(f.db,'classes',cls,'members',mid))}catch(e){}}
    route('class');
  }
};

registerViews({ class: classView });
