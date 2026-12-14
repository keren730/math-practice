import { useState, type CSSProperties, type FormEvent } from 'react';
import { CLOUD_ON } from '../config';
import { cleanName } from '../lib/format';
import { useApp } from '../state/AppContext';
import { LevelCards } from './LevelPicker';
import { Mascot } from './Icons';

// Floating operators in the background: symbol, left, top, colour, animation delay.
const FLOATIES = [['+', '8%', '9%', 'var(--ink)', '0s'], ['−', '76%', '5%', 'var(--red)', '1.2s'], ['×', '10%', '60%', '#c99a00', '.6s'],
  ['÷', '80%', '56%', 'var(--ink)', '1.8s'], ['=', '44%', '88%', 'var(--red)', '2.4s'], ['+', '72%', '84%', '#c99a00', '3s']];

export function Welcome() {
  const { progress, invite, setName, enterClass, dropInvite, go } = useApp();
  const [name, setNameInput] = useState(progress.name || '');
  const [shake, setShake] = useState(false);
  const known = progress.name || '';

  const start = (e: FormEvent) => {
    e.preventDefault();
    const v = cleanName(name);
    if (!v) { setShake(false); requestAnimationFrame(() => setShake(true)); return; }
    setName(v);
    if (invite && CLOUD_ON() && progress.cls !== invite) {   // opened from an invite link: join that class
      const code = invite;
      dropInvite();
      void enterClass(code, v);
      return;
    }
    dropInvite();
    go({ s: 'menu' }, 'replace');
  };

  return (
    <form className="screen welcome" onSubmit={start}>
      <div className="floaties" aria-hidden="true">
        {FLOATIES.map(([sym, left, top, color, delay], i) => <span key={i} style={{ top, left, color, animationDelay: delay } as CSSProperties}>{sym}</span>)}
      </div>
      <div className="wbody">
        <Mascot />
        <h1>{known ? <>היי {known}!<br />מוכנים להמשיך?</> : 'היי! בואו נתרגל חשבון'}</h1>
        {invite && CLOUD_ON() && (
          <div className="invitecard">
            <b>הוזמנתם להצטרף לכיתה</b>
            <span className="code" dir="auto">{invite}</span>
            <small>אחרי שמתחילים, הכינוי והנקודות השבועיות יופיעו בלוח הכיתה. אפשר לעזוב בכל רגע.</small>
          </div>
        )}
        <label className="wl" htmlFor="nm">איך קוראים לך?</label>
        <input id="nm" className={'nameIn' + (shake ? ' shake' : '')} maxLength={16} autoComplete="off" autoCapitalize="words"
          placeholder="הקלידו שם" value={name} onChange={e => setNameInput(e.target.value)} onAnimationEnd={() => setShake(false)} />
        <div className="wl">באיזו רמה מתרגלים?</div>
        <LevelCards />
        <button type="submit" className="go">יאללה, מתחילים!</button>
      </div>
    </form>
  );
}
