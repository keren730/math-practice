import { useEffect, useMemo, useRef, useState } from 'react';
import { CLOUD_ON } from '../config';
import { getDriver } from '../cloud';
import { CLASS_RE, inviteUrl, memberDoc, normClass, rankBoard, tierOf, weekKeyOf } from '../model/classboard';
import { cleanName } from '../lib/format';
import { newCode } from '../lib/random';
import { useApp } from '../state/AppContext';
import { BottomNav } from './BottomNav';
import { Crown } from './Icons';
import { useBoard } from './useBoard';
import { useCopy } from './useCopy';

function Frame({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="screen">
      <header className="appbar"><h2><span className="mk">הכיתה שלי</span></h2>{right}</header>
      <div className="sbody">{children}</div>
      <BottomNav current="class" />
    </div>
  );
}

export function ClassTab() {
  const { progress } = useApp();
  if (!CLOUD_ON()) return <Frame><p className="fbtext">לוח הכיתה זמין כשהאתר מחובר לענן.</p></Frame>;
  return progress.cls ? <ClassBoardScreen cls={progress.cls} /> : <JoinClass />;
}

// ---- not in a class yet: join with a code, or create one ----
function JoinClass() {
  const { progress, enterClass } = useApp();
  const [nick, setNick] = useState(progress.name || '');
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const nickRef = useRef<HTMLInputElement>(null);

  // Checks the nickname and returns it, or shows what is missing.
  const checkNick = () => {
    const n = cleanName(nick);
    if (!n) { nickRef.current?.focus(); setErr('איך נקרא לכם בלוח? כתבו כינוי'); }
    return n;
  };
  // Does a class with this code exist? Null when we could not find out (the error is already shown).
  const classExists = async (c: string): Promise<boolean | null> => {
    setErr('בודקים…');
    const d = await getDriver();
    if (!d) { setErr('אין חיבור לענן כרגע. נסו שוב בעוד רגע'); return null; }
    try { return await d.exists(c); } catch { setErr('לא הצלחנו לבדוק את הקוד. נסו שוב'); return null; }
  };

  const join = async () => {
    const n = checkNick(); if (!n) return;
    const c = normClass(code);
    if (!CLASS_RE.test(c)) return setErr('הקוד הוא 4 עד 20 אותיות וספרות. בדקו שהקלדתם אותו נכון');
    const exists = await classExists(c);
    if (exists === null) return;
    if (!exists) return setErr('לא מצאנו כיתה עם הקוד הזה');
    void enterClass(c, n);
  };
  const create = async () => {
    const n = checkNick(); if (!n) return;
    let c = normClass(code);
    if (!code.trim()) c = newCode().slice(0, 8);            // no code typed: a random one
    else {
      if (!CLASS_RE.test(c)) return setErr('הקוד הוא 4 עד 20 אותיות וספרות');
      const exists = await classExists(c);
      if (exists === null) return;
      if (exists) return setErr('כבר קיימת כיתה עם הקוד הזה. אם היא שלכם, לחצו על הצטרפות');
    }
    void enterClass(c, n);
  };

  return (
    <Frame>
      <div className="classhero"><Crown /><p>מי מתרגל הכי הרבה השבוע? מצטרפים לכיתה ומתחרים בכיף על הכתר.</p></div>
      <div className="field">
        <label htmlFor="cn">הכינוי שלי בלוח</label>
        <input id="cn" ref={nickRef} className="nameIn small" maxLength={16} autoComplete="off" value={nick} onChange={e => setNick(e.target.value)} />
        <small className="hint">מומלץ כינוי, לא שם מלא. הכינוי והנקודות השבועיות יופיעו לכל מי שבכיתה, ואפשר לעזוב בכל רגע.</small>
      </div>
      <div className="field">
        <label htmlFor="cc">קוד הכיתה</label>
        <div className="inrow">
          <input id="cc" className="nameIn small" dir="auto" maxLength={24} autoComplete="off" autoCapitalize="none" placeholder="למשל: ד2נבו"
            value={code} onChange={e => setCode(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') void join(); }} />
          <button className="btn" onClick={() => void join()}><span>הצטרפות</span></button>
        </div>
        <small className="hint err" role="status">{err}</small>
        <small className="hint">יש כבר קוד? מקלידים ולוחצים הצטרפות. רוצים כיתה חדשה? אפשר לבחור קוד משלכם (4 עד 20 אותיות וספרות) וללחוץ ״יצירת כיתה חדשה״, או להשאיר ריק לקוד אקראי. קוד קצר קל לניחוש, וכל מי שינחש אותו יראה את הלוח.</small>
      </div>
      <div className="or">או</div>
      <button className="btn big wide alt" onClick={() => void create()}>יצירת כיתה חדשה</button>
    </Frame>
  );
}

// ---- in a class: code, invite link, the live board ----
function ClassBoardScreen({ cls }: { cls: string }) {
  const { leaveClass } = useApp();
  const shown = /^[a-z2-9]{8}$/.test(cls) ? cls.slice(0, 4) + '-' + cls.slice(4) : cls;   // random codes are shown as abcd-efgh
  const [codeCopied, copyCode] = useCopy(cls);
  const [linkCopied, copyLink] = useCopy(inviteUrl(location.href.split('#')[0].split('?')[0], cls));

  return (
    <Frame right={<button className="chip" onClick={copyCode}><b>קוד הכיתה</b><span dir="auto" className="code">{codeCopied ? 'הועתק ✓' : shown}</span></button>}>
      <div className="invite">
        <span>הזמינו חברים לכיתה<small>הקישור מצרף חברים לכיתה בלחיצה אחת.</small></span>
        <button className="btn" onClick={copyLink}><span>{linkCopied ? 'הועתק ✓' : 'העתקת קישור הזמנה'}</span></button>
      </div>
      <Board cls={cls} />
      <p className="pnote">
        הנקודות מתאפסות בכל יום ראשון. תשובה נכונה = נקודה, ובאתגר = 2 נקודות. הקישור שלמעלה מצרף חברים לכיתה בלחיצה אחת.<br />
        <button className="link" onClick={() => { if (confirm('לעזוב את הכיתה? הכינוי והנקודות שלכם יימחקו מהלוח.')) void leaveClass(); }}>עזיבת הכיתה</button>
      </p>
    </Frame>
  );
}

function Board({ cls }: { cls: string }) {
  const { progress } = useApp();
  const { list: remote, status } = useBoard(cls);
  const mid = progress.mid;

  // This kid's own entry is always computed locally, so points show up before the cloud answers.
  const { list, me, msg, tier, mine } = useMemo(() => {
    const now = new Date(), wk = weekKeyOf(now);
    const mine = { id: mid, ...memberDoc(progress, now) };
    const list = rankBoard([...remote.filter(m => m.id !== mid), mine], wk);
    const me = list.findIndex(m => m.id === mid), w = list[me].w;
    let msg: string;
    if (list.length === 1) msg = 'אתם לבד בכיתה בינתיים. שלחו את קישור ההזמנה לחברים כדי להתחיל להתחרות!';
    else if (me === 0) msg = list[1].w === w ? `שווים בנקודות עם ${list[1].n}! עוד תשובה נכונה והכתר שלכם` : 'אתם במקום הראשון! שימרו על הכתר';
    else {
      const up = list[me - 1], gap = up.w - w;
      msg = gap > 0 ? `עוד ${gap + 1} נקודות כדי לעקוף את ${up.n}` : `שווים בנקודות עם ${up.n}! עוד תשובה נכונה ועוקפים`;
    }
    return { list, me, msg, tier: tierOf(w), mine };
  }, [remote, progress, mid]);

  // The podium animates when it first appears, and stays still when later updates arrive.
  const sig = JSON.stringify(list.map(m => [m.id, m.n, m.w, m.a, m.s]));
  const paints = useRef(0);
  const [still, setStill] = useState(false);
  useEffect(() => { paints.current++; if (paints.current > 1) setStill(true); }, [sig]);

  if (status === 'err') return <div id="board"><p className="fbtext">לא הצלחנו לטעון את הלוח. בדקו את החיבור לאינטרנט.</p></div>;
  if (status === 'wait' && !remote.length) return <div id="board"><p className="fbtext">טוענים את הלוח…</p></div>;

  const w = list[me].w;
  const col = (m: (typeof list)[number], r: number) => (
    <div key={m.id} className={`pcol p${r + 1}${m.id === mine.id ? ' me' : ''}`}>
      {r === 0 && <Crown />}
      <div className="nick">{m.n}</div><div className="pts">{m.w} נק׳</div><div className="pblock">{r + 1}</div>
    </div>
  );
  return (
    <div id="board" className={still ? 'still' : ''}>
      <div className="mystat">
        <div className="tier">הדרגה שלי: {tier.name}</div>
        <div className="msg">{msg}</div>
        <div className="tierbar"><i style={{ width: tier.pct + '%' }} /></div>
        <small className="hint">{w} נקודות השבוע · {tier.next ? `עוד ${tier.need} לדרגת ${tier.next}` : 'זו הדרגה הגבוהה ביותר!'}</small>
      </div>
      <div className="podium">{[1, 0, 2].filter(r => list[r]).map(r => col(list[r], r))}</div>
      {list.slice(3).map((m, i) => (
        <div key={m.id} className={'brow' + (m.id === mine.id ? ' me' : '')}>
          <span className="rk">{i + 4}</span>
          <span className="nm">{m.n}<small>{m.a}% נכון{m.s > 1 ? ` · רצף ${m.s} ימים` : ''}</small></span>
          <span className="bp">{m.w}</span>
        </div>
      ))}
    </div>
  );
}
