// The app frame: the #app element, routing between screens, browser history and the bottom navigation.
import { INVITE, SCREEN, setRoute } from '../state.js';
import { stopBoard } from '../cloud.js';
import { ICON } from './icons.js';

export const app = () => document.getElementById('app');

// Screens register themselves here (views.js, class-view.js).
const VIEWS = {};
export const registerViews = v => Object.assign(VIEWS, v);

// The address always keeps a pending invite so a reload does not lose it.
export function hurl(){const q=[];if(INVITE)q.push('class='+encodeURIComponent(INVITE));return location.pathname+(q.length?'?'+q.join('&'):'')}
export function hist(mode,state){try{history[mode+'State'](state,'',hurl())}catch(e){}}
export function route(s, a) { if (s !== 'class') stopBoard(); setRoute(s, a); (VIEWS[s] || VIEWS.menu)(a); }
export function goto(s,a,mode){if(mode)hist(mode,{s,a});route(s,a)}
// The phone's back button: step back through the screens, or fall back to the home screen.
export function goBack() { const b = SCREEN; try { history.back(); } catch (e) { /* ignore */ } setTimeout(() => { if (SCREEN === b) route('menu'); }, 150); }
export function navHtml(cur){
  const t=[['menu','תרגול'],['progress','התקדמות'],['class','הכיתה'],['me','אני']];
  return `<nav class="nav">${t.map(([k,l])=>`<button class="${cur===k?'on':''}" data-act="tab:${k}" aria-label="${l}">${ICON[k]}<span>${l}</span></button>`).join('')}</nav>`;
}
