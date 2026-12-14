// A practice: build the questions, show one at a time, accept answers (with retries), and show the results.
import { S, setS, setScreen } from '../state.js';
import { lv } from '../settings.js';
import { QN } from '../config.js';
import { rec, saveRun, clearRun, loadRun, saveBest, logSession, getName } from '../storage.js';
import { gensFor, mockGens } from '../questions/index.js';
import { fmt, esc } from '../lib/format.js';
import { pick, shuffle } from '../lib/random.js';
import { app, route, goto, hist, goBack } from './shell.js';

export function resume(){
  const r=loadRun();if(!r)return route('menu');setS({...r,gens:gensFor(r.id),done:false});
  if(r.ans){if(r.i<r.qs.length-1){S.i=r.i+1;show()}else finish()}else show();
}
export function beginQuiz(title,gens,n,id,exact){hist('push',{s:'quiz'});start(title,gens,n,id,exact)}
function build(gens,n,exact){
  const qs=[];const seen=new Set();const order=exact?gens:[];
  if(!exact){let pool=[];while(pool.length<n)pool=pool.concat(shuffle(gens));pool.slice(0,n).forEach(f=>order.push(f))}
  order.forEach(f=>{let q,tries=0;do{q=f();tries++}while(seen.has(q.q+q.svg)&&tries<8);seen.add(q.q+q.svg);qs.push(q)});
  return qs;
}
function start(title,gens,n,id,exact){setS({title,gens,id,qs:build(gens,n,exact),i:0,score:0,wrong:[],done:false,exact:!!exact});show()}
function show(){
  const q=S.qs[S.i],n=S.qs.length;S.done=false;S.missed=false;S.tries=0;saveRun();setScreen('quiz');
  app().innerHTML=`<div class="screen s-quiz"><div class="top"><button class="iconbtn" id="exit" aria-label="יציאה מהתרגול">✕</button><div class="prog" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${k<S.i?'on':k===S.i?'cur':''}"></i>`).join('')}</div><span class="cnt">${S.i+1} מתוך ${n}</span></div>
  <div class="sbody"><div class="card"><div class="qhead"><span class="qn">${S.i+1}</span><span>${S.title}</span></div>${q.svg?`<div class="figwrap">${q.svg}</div>`:''}<div class="qtext">${q.q}</div>
  <div id="ans">${q.type==='num'?`<div class="numrow"><input id="in" type="text" inputmode="numeric" autocomplete="off" aria-label="התשובה שלכם" placeholder="התשובה"><span class="unit">${q.unit}</span><button class="btn" id="chk">בדיקה</button></div>`
   :`<div class="opts">${q.options.map((o,i)=>`<button class="opt" data-i="${i}">${o.h}</button>`).join('')}</div>`}</div><div id="fb"></div></div></div><div class="qbar" id="qbar"></div></div>`;
  document.getElementById('exit').onclick=()=>goBack();
  if(q.type==='num'){const inp=document.getElementById('in');inp.focus({preventScroll:true});
    const go=()=>{const raw=inp.value.replace(/[,\s]/g,'');if(raw===''||isNaN(Number(raw))){inp.focus();return}answer(Number(raw)===q.answer)};
    document.getElementById('chk').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'&&!S.done){e.preventDefault();go()}}}
  else document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.i);if(!q.options[i].ok){b.classList.add('wrong','tried');b.disabled=true}answer(q.options[i].ok)});
}
function answer(ok){
  if(S.done)return;const q=S.qs[S.i];
  if(!ok)return miss(q);
  if(!S.missed){S.score++;if(!S.retry)rec(q.sub,true)} /* נקודה רק על הצלחה בניסיון הראשון */
  complete(q,S.missed?'retry':'first');
}
function miss(q){ /* טעות: אפשר לנסות שוב עד שמצליחים */
  S.tries++;
  if(!S.missed){S.missed=true;S.wrong.push(q);if(!S.retry)rec(q.sub,false)} /* נספרת כטעות פעם אחת */
  if(q.type==='num'){const inp=document.getElementById('in');inp.classList.add('wrong','shake');
    setTimeout(()=>{inp.classList.remove('wrong','shake');inp.value='';inp.focus({preventScroll:true})},650)}
  const fb=document.getElementById('fb');
  fb.innerHTML=`<div class="fb bad"><h3><span class="mark">✗</span>לא בדיוק. נסו שוב!</h3>${S.tries>=2?`<div class="why">צריכים עזרה? <button class="link" id="showsol">הראו לי את הפתרון</button></div>`:''}</div>`;
  const ss=document.getElementById('showsol');if(ss)ss.onclick=()=>complete(q,'solution');
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function complete(q,how){ /* how: first = הצלחה בניסיון הראשון, retry = הצלחה אחרי טעות, solution = ראו את הפתרון */
  S.done=true;saveRun(true);
  let corr;
  if(q.type==='num'){const inp=document.getElementById('in');inp.disabled=true;inp.classList.remove('wrong');if(how!=='solution')inp.classList.add('right');document.getElementById('chk').disabled=true;corr=`<span class="eq">${fmt(q.answer)}</span> ${q.unit}`}
  else{document.querySelectorAll('.opt').forEach((b,i)=>{b.disabled=true;if(q.options[i].ok)b.classList.add('right')});corr=q.options.find(o=>o.ok).h}
  const last=S.i===S.qs.length-1;
  const head=how==='first'?`<span class="mark">✓</span>${pick(['כל הכבוד!','נכון מאוד!','מעולה!','יפה מאוד!'])}`
    :how==='retry'?`<span class="mark">✓</span>הצלחתם! התשובה: <mark>${corr}</mark>`
    :`<span class="mark">✗</span>הפתרון: <mark>${corr}</mark>`;
  const fb=document.getElementById('fb');
  fb.innerHTML=`<div class="fb ${how==='solution'?'bad':'ok'}"><h3>${head}</h3><div class="why">${q.explain}</div></div>`;
  document.getElementById('qbar').innerHTML=`<button class="btn big wide" id="nx">${last?'לסיום':'השאלה הבאה ←'}</button>`;
  const nx=document.getElementById('nx');nx.focus({preventScroll:true});nx.onclick=next;
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function next(){if(S.i<S.qs.length-1){S.i++;show()}else finish()}
function finish(){
  const n=S.qs.length,p=Math.round(S.score/n*100);const stars=p>=90?3:p>=70?2:p>=50?1:0;
  if(S.id&&!S.retry)saveBest(S.id+(lv()===2?'_h':''),p);
  if(!S.retry)logSession();
  clearRun();hist('replace',{s:'result'});setScreen('result');
  const msg=p>=90?'מדהים! אתם מוכנים למבדק':p>=70?'עבודה טובה! עוד קצת תרגול והכול יושב':p>=50?'התחלה טובה. כדאי לחזור על ההסברים ולנסות שוב':'לא נורא, כל תרגול מקדם. נסו שוב אחרי שתקראו את ההסברים';
  const nm=getName();
  app().innerHTML=`<div class="screen s-result"><div class="sbody"><div class="card result"><h1>${nm?esc(nm)+', ':''}סיימתם!</h1><div class="stars" aria-label="${stars} כוכבים מתוך 3">${'★'.repeat(stars)}<span>${'★'.repeat(3-stars)}</span></div><div class="grade"><b>${S.score}</b><small>מתוך ${n}</small></div><p>${msg}</p>
  <div class="actions">${S.wrong.length?`<button class="btn big" id="rw">לתרגל שוב את הטעויות (${S.wrong.length})</button>`:''}<button class="btn big alt" id="again">סבב חדש</button><button class="btn big alt" id="hm">לתפריט</button></div>
  ${S.wrong.length?`<div class="wronglist"><h2>שאלות שכדאי לחזור עליהן</h2>${S.wrong.map(q=>`<div class="w">${q.svg?`<div class="figwrap" style="transform:scale(.8);margin:-10px 0">${q.svg}</div>`:''}<div>${q.q}</div><div style="color:var(--ink2);margin-top:4px">${q.explain}</div></div>`).join('')}</div>`:''}</div></div></div>`;
  const rw=document.getElementById('rw');if(rw)rw.onclick=()=>{const w=S.wrong;hist('replace',{s:'quiz'});setS({...S,qs:w,i:0,score:0,wrong:[],retry:true});show()};
  document.getElementById('again').onclick=()=>{const f=S.exact?mockGens():S.gens;hist('replace',{s:'quiz'});start(S.title,f,S.exact?f.length:QN,S.id,S.exact)};
  document.getElementById('hm').onclick=()=>goto('menu',null,'replace');
}
