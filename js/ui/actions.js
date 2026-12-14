// Everything the buttons do: the action table (data-act="name:arg") and the page-wide event handlers.
import { ST, S, SCREEN, SARG, INVITE, setInvite } from '../state.js';
import { lv as level } from '../settings.js';
import { QN, CLOUD_ON } from '../config.js';
import { ALLSUBS, TOPICS } from '../questions/topics.js';
import { subGens, mockGens } from '../questions/index.js';
import { clearRun, setLevel, setName, resetProgress } from '../storage.js';
import { classPush } from '../cloud.js';
import { cleanName } from '../lib/format.js';
import { app, route, goto, hist, goBack } from './shell.js';
import { beginQuiz, resume } from './quiz.js';
import { classActions, acceptInvite } from './class-view.js';

async function copyLink(b){
  const t=b.dataset.copy;try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove()}
  const sp=b.querySelector('span')||b,old=sp.textContent;sp.textContent='הועתק ✓';setTimeout(()=>{sp.textContent=old},2000);
}

export const ACT = {
  tab(v){goto(v,null,'replace')},
  back(){goBack()},
  topic(id){goto('topic',id,'push')},
  sub(id){const s=ALLSUBS.find(x=>x.id===id);if(s)beginQuiz(s.title,subGens(s),QN,s.id)},
  mixed(id){const t=TOPICS.find(x=>x.id===id);if(t)beginQuiz(t.title+' – תרגול מעורב',t.subs.flatMap(subGens),QN,'t_'+t.id)},
  mock(){const gens=mockGens();beginQuiz('מבדק מלא',gens,gens.length,'mock',true)},
  resume(){hist('push',{s:'quiz'});resume()},
  discard(){clearRun();route(SCREEN,SARG)},
  lv(v){setLevel(Number(v)===2?2:1);if(SCREEN==='welcome')document.querySelectorAll('.lvc').forEach(b=>b.classList.toggle('on',b.dataset.act==='lv:'+level()));else route(SCREEN,SARG)},
  go(){
    const i=document.getElementById('nm'),v=cleanName(i.value);
    if(!v){i.classList.remove('shake');void i.offsetWidth;i.classList.add('shake');i.focus();return}
    ST.name=v;setLevel(level());
    if(INVITE&&CLOUD_ON()&&ST.cls!==INVITE){acceptInvite(v);return}
    setInvite('');goto('menu',null,'replace');
  },
  savename(v,a){const i=document.getElementById('nm2'),n=cleanName(i.value);if(!n){i.focus();return}setName(n);i.value=n;const sp=a.querySelector('span');sp.textContent='נשמר ✓';setTimeout(()=>{sp.textContent='שמירה'},1800)},
  reset(){if(confirm('למחוק את כל ההתקדמות והשיאים?')){resetProgress();route(SCREEN,SARG)}},
  ...classActions,
};

// Wire up clicks (data-act / data-copy), Enter, the back button and leaving the page.
export function installEvents() {
  app().addEventListener('click', e => {
  const c=e.target.closest('[data-copy]');if(c){copyLink(c);return}
  const a=e.target.closest('[data-act]');if(!a)return;
  const k=a.dataset.act,j=k.indexOf(':'),name=j<0?k:k.slice(0,j),arg=j<0?'':k.slice(j+1);
  if(ACT[name])ACT[name](arg,a);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target && e.target.id === 'nm') { e.preventDefault(); ACT.go(); return; }   // welcome screen: Enter = go
    if(e.key==='Enter'&&S&&S.done&&SCREEN==='quiz'){const nx=document.getElementById('nx');if(nx&&document.activeElement!==nx){e.preventDefault();nx.click()}}
  });
  window.addEventListener('popstate',e=>{const st=e.state||{s:'welcome'};if(st.s==='quiz'||st.s==='result')route('menu');else route(st.s,st.a)});
  document.addEventListener('visibilitychange', () => { if (document.hidden) classPush(true); });
}
