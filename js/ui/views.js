// The screens: welcome, home (topic tiles), topic page, progress and "me".
import { ST, BEST, INVITE } from '../state.js';
import { lv } from '../settings.js';
import { QM, CLOUD_ON } from '../config.js';
import { TOPICS, ALLSUBS } from '../questions/topics.js';
import { subStat, streak } from '../model/stats.js';
import { getName, loadRun } from '../storage.js';
import { esc } from '../lib/format.js';
import { app, navHtml, registerViews } from './shell.js';
import { MASCOT, LVICON } from './icons.js';

const STATUS={strong:'חזק',ok:'בדרך',weak:'כדאי לתרגל',new:'עוד לא תרגלתם'};
function progress(st=ST){
  const rows=ALLSUBS.map(s=>({s,...subStat(s.id,st)}));
  const total=rows.reduce((a,r)=>a+r.t,0),corr=rows.reduce((a,r)=>a+r.c,0),acc=total?Math.round(corr/total*100):0;
  const strong=rows.filter(r=>r.status==='strong'),weak=rows.filter(r=>r.status==='weak').sort((a,b)=>a.acc-b.acc),fresh=rows.filter(r=>r.status==='new');
  let fb;
  if(total<10)fb='התחלה טובה! אחרי עוד קצת תרגול תופיע כאן תמונה ברורה של מה חזק ומה כדאי לחזק.';
  else{fb=`ענו נכון על ${acc}% מתוך ${total} שאלות. `;
    if(strong.length)fb+=`נושאים חזקים: ${strong.slice(0,3).map(r=>r.s.title).join(', ')}. `;
    if(weak.length)fb+=`כדאי לחזור על: ${weak.slice(0,3).map(r=>r.s.title).join(', ')}.`;
    else if(fresh.length)fb+=`עוד לא תרגלו: ${fresh.slice(0,3).map(r=>r.s.title).join(', ')}.`;
    else fb+='אין כרגע נושא חלש. כל הכבוד!'}
  const html=`<div class="stats"><div><b>${total}</b><small>שאלות שנענו</small></div><div><b>${total?acc+'%':'—'}</b><small>תשובות נכונות</small></div><div><b>${strong.length}/${rows.length}</b><small>נושאים חזקים</small></div><div><b>${streak(st)}</b><small>ימים ברצף</small></div></div>
   <p class="fbtext">${fb}</p>${weak.length?`<button class="btn" data-act="sub:${weak[0].s.id}">לתרגל: ${weak[0].s.title}</button>`:''}
   <div class="prows">${rows.map(r=>`<button class="prow ${r.status}" data-act="sub:${r.s.id}"><span class="pn">${r.s.title}</span><span class="pbar"><i style="width:${r.status==='new'?0:r.acc}%"></i></span><span class="pp">${r.status==='new'?'—':r.acc+'%'}</span><span class="ps">${r.status==='new'&&r.n?'עוד קצת תרגול':STATUS[r.status]}</span></button>`).join('')}</div>
   ${st.log.length?`<h3>תרגולים אחרונים</h3><div class="plog">${st.log.slice(-6).reverse().map(l=>{const d=new Date(l.t);return `<div><span>${d.getDate()}.${d.getMonth()+1}</span><span>${l.id==='mock'?'מבדק מלא':l.title}${l.lv===2?' (אתגר)':''}</span><b>${l.s}/${l.n}</b></div>`}).join('')}</div>`:''}`;
  return {html};
}
function runBanner(){
  const run=loadRun();if(!run)return '';
  return `<div class="resume"><div><b>יש תרגול שלא סיימתם</b><div>${run.title} · שאלה ${Math.min(run.ans?run.i+2:run.i+1,run.qs.length)} מתוך ${run.qs.length}</div></div><div class="ra"><button class="btn" data-act="resume">להמשיך</button><button class="link" data-act="discard">ביטול התרגול</button></div></div>`;
}
function welcomeView(){
  const nm=getName(),fl=[['+','8%','9%','var(--ink)','0s'],['−','76%','5%','var(--red)','1.2s'],['×','10%','60%','#c99a00','.6s'],['÷','80%','56%','var(--ink)','1.8s'],['=','44%','88%','var(--red)','2.4s'],['+','72%','84%','#c99a00','3s']];
  app().innerHTML=`<div class="screen welcome"><div class="floaties" aria-hidden="true">${fl.map(f=>`<span style="top:${f[2]};left:${f[1]};color:${f[3]};animation-delay:${f[4]}">${f[0]}</span>`).join('')}</div>
  <div class="wbody">${MASCOT}<h1>${nm?`היי ${esc(nm)}!<br>מוכנים להמשיך?`:'היי! בואו נתרגל חשבון'}</h1>
  ${INVITE&&CLOUD_ON()?`<div class="invitecard"><b>הוזמנתם להצטרף לכיתה</b><span class="code" dir="auto">${esc(INVITE)}</span><small>אחרי שמתחילים, הכינוי והנקודות השבועיות יופיעו בלוח הכיתה. אפשר לעזוב בכל רגע.</small></div>`:''}
  <label class="wl" for="nm">איך קוראים לך?</label><input id="nm" class="nameIn" maxlength="16" autocomplete="off" autocapitalize="words" placeholder="הקלידו שם" value="${esc(nm)}">
  <div class="wl">באיזו רמה מתרגלים?</div>
  <div class="lvcards"><button class="lvc ${lv()===1?'on':''}" data-act="lv:1">${LVICON[1]}<b>כמו בחוברת</b><small>כמו התרגילים בחוברת</small></button><button class="lvc ${lv()===2?'on':''}" data-act="lv:2">${LVICON[2]}<b>אתגר</b><small>קצת יותר קשה</small></button></div>
  <button class="go" data-act="go">יאללה, מתחילים!</button></div></div>`;
}
function menuView(){
  const acc=t=>{const r=t.subs.map(s=>subStat(s.id,ST)).filter(x=>x.status!=='new');return r.length?Math.round(r.reduce((a,x)=>a+x.acc,0)/r.length):0};
  app().innerHTML=`<div class="screen"><header class="appbar"><div class="who"><div class="hi">שלום ${esc(getName()||'חבר')}!</div></div></header>
  <div class="sbody">${runBanner()}<div class="tiles">${TOPICS.map((t,i)=>`<button class="tile" data-act="topic:${t.id}" style="--tc:${t.color};--tcl:${t.color}38"><span class="tn">${i+1}</span><b>${t.title}</b><small>${t.subs.length} ${t.subs.length===1?'נושא':'תתי-נושאים'}</small><span class="tbar"><i style="width:${acc(t)}%"></i></span></button>`).join('')}</div>
  <button class="mockbtn" data-act="mock"><span class="medal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" fill="#d4a017" stroke="#1b2b5e" stroke-width="1.5" stroke-linejoin="round"/></svg></span><span class="mt"><b>מבדק מלא</b><small>${QM} שאלות מכל הנושאים, כמו במבדק האמיתי</small></span><span class="gob" aria-hidden="true">←</span></button></div>${navHtml('menu')}</div>`;
}
function topicView(id){
  const t=TOPICS.find(x=>x.id===id)||TOPICS[0];
  app().innerHTML=`<div class="screen" style="--tc:${t.color};--tcl:${t.color}38"><header class="appbar"><button class="iconbtn" data-act="back" aria-label="חזרה">→</button><h2><span class="mk">${t.title}</span></h2></header>
  <div class="sbody"><div class="subs">${t.subs.map(s=>{const b=BEST[s.id+(lv()===2?'_h':'')];return `<button class="subbtn" data-act="sub:${s.id}"><span class="st"><b>${s.title}</b><small>${s.pages}</small></span>${b!=null?`<span class="best" title="השיא שלכם">${b}</span>`:''}</button>`}).join('')}</div>
  <button class="btn big wide" data-act="mixed:${t.id}">תרגול מעורב בנושא</button></div>${navHtml('menu')}</div>`;
}
function progressView(){
  app().innerHTML=`<div class="screen"><header class="appbar"><h2><span class="mk">ההתקדמות שלי</span></h2></header><div class="sbody">${progress().html}</div>${navHtml('progress')}</div>`;
}
function meView(){
  app().innerHTML=`<div class="screen"><header class="appbar"><h2><span class="mk">אני</span></h2></header><div class="sbody">
  <div class="field"><label for="nm2">השם שלי</label><div class="inrow"><input id="nm2" class="nameIn small" maxlength="16" autocomplete="off" value="${esc(getName())}"><button class="btn" data-act="savename"><span>שמירה</span></button></div></div>
  <div class="field"><label>רמת קושי</label><div class="seg" role="group" aria-label="רמת קושי"><button class="${lv()===1?'on':''}" data-act="lv:1">כמו בחוברת</button><button class="${lv()===2?'on':''}" data-act="lv:2">אתגר</button></div><small class="hint">${lv()===1?'ברמה של התרגילים בחוברת':'קצת יותר קשה מהחוברת'}</small></div>
  <p class="pnote">ההתקדמות נשמרת במכשיר הזה, בדפדפן הזה.<br><button class="link" data-act="reset">איפוס ההתקדמות</button></p></div>${navHtml('me')}</div>`;
}

registerViews({ welcome: welcomeView, menu: menuView, topic: topicView, progress: progressView, me: meView });
