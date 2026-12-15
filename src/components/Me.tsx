import { useEffect, useRef, useState } from 'react';
import { cleanName } from '../lib/format';
import { useApp } from '../state/AppContext';
import { useMuted } from '../state/useMuted';
import { BottomNav } from './BottomNav';

export function Me() {
  const { progress, level, setName, setLevel, resetProgress } = useApp();
  const [name, setNameInput] = useState(progress.name || '');
  const [saved, setSaved] = useState(false);
  const [muted, setMuted] = useMuted();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const save = () => {
    const n = cleanName(name);
    if (!n) return;
    setName(n);
    setNameInput(n);
    setSaved(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="screen">
      <header className="appbar"><h2><span className="mk">אני</span></h2></header>
      <div className="sbody">
        <div className="field">
          <label htmlFor="nm2">השם שלי</label>
          <div className="inrow">
            <input id="nm2" className="nameIn small" maxLength={16} autoComplete="off" value={name}
              onChange={e => setNameInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') save(); }} />
            <button className="btn" onClick={save}><span>{saved ? 'נשמר ✓' : 'שמירה'}</span></button>
          </div>
        </div>
        <div className="field">
          <label>רמת קושי</label>
          <div className="seg" role="group" aria-label="רמת קושי">
            <button className={level === 1 ? 'on' : ''} onClick={() => setLevel(1)}>כמו בחוברת</button>
            <button className={level === 2 ? 'on' : ''} onClick={() => setLevel(2)}>אתגר</button>
          </div>
          <small className="hint">{level === 1 ? 'ברמה של התרגילים בחוברת' : 'קצת יותר קשה מהחוברת'}</small>
        </div>
        <div className="field">
          <label>צלילים</label>
          <div className="seg" role="group" aria-label="צלילים">
            <button className={!muted ? 'on' : ''} onClick={() => setMuted(false)}>פועלים</button>
            <button className={muted ? 'on' : ''} onClick={() => setMuted(true)}>כבויים</button>
          </div>
        </div>
        <p className="pnote">
          ההתקדמות נשמרת במכשיר הזה, בדפדפן הזה.<br />
          <button className="link" onClick={() => { if (confirm('למחוק את כל ההתקדמות והשיאים?')) resetProgress(); }}>איפוס ההתקדמות</button>
        </p>
      </div>
      <BottomNav current="me" />
    </div>
  );
}
