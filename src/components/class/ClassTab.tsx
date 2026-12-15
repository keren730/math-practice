import { CLOUD_ON } from '../../config';
import { inviteUrl } from '../../model/classboard';
import { useApp } from '../../state/AppContext';
import { BottomNav } from '../BottomNav';
import { Crown } from '../Icons';
import { useJoinClass } from './useJoinClass';
import { useRanking } from './useRanking';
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
  const [j, { nickInput }] = useJoinClass();
  return (
    <Frame>
      <div className="classhero"><Crown /><p>מי מתרגל הכי הרבה השבוע? מצטרפים לכיתה ומתחרים בכיף על הכתר.</p></div>
      <div className="field">
        <label htmlFor="cn">הכינוי שלי בלוח</label>
        <input id="cn" ref={nickInput} className="nameIn small" maxLength={16} autoComplete="off" value={j.nick} onChange={e => j.setNick(e.target.value)} />
        <small className="hint">מומלץ כינוי, לא שם מלא. הכינוי והנקודות השבועיות יופיעו לכל מי שבכיתה, ואפשר לעזוב בכל רגע.</small>
      </div>
      <div className="field">
        <label htmlFor="cc">קוד הכיתה</label>
        <div className="inrow">
          <input id="cc" className="nameIn small" dir="auto" maxLength={24} autoComplete="off" autoCapitalize="none" placeholder="למשל: ד2נבו"
            value={j.code} onChange={e => j.setCode(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') void j.join(); }} />
          <button className="btn" onClick={() => void j.join()}><span>הצטרפות</span></button>
        </div>
        <small className="hint err" role="status">{j.message}</small>
        <small className="hint">יש כבר קוד? מקלידים ולוחצים הצטרפות. רוצים כיתה חדשה? אפשר לבחור קוד משלכם (4 עד 20 אותיות וספרות) וללחוץ ״יצירת כיתה חדשה״, או להשאיר ריק לקוד אקראי. קוד קצר קל לניחוש, וכל מי שינחש אותו יראה את הלוח.</small>
      </div>
      <div className="or">או</div>
      <button className="btn big wide alt" onClick={() => void j.create()}>יצירת כיתה חדשה</button>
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
  const r = useRanking(cls);
  if (r.status === 'err') return <div id="board"><p className="fbtext">לא הצלחנו לטעון את הלוח. בדקו את החיבור לאינטרנט.</p></div>;
  if (r.status === 'wait' && r.empty) return <div id="board"><p className="fbtext">טוענים את הלוח…</p></div>;

  const column = (m: (typeof r.list)[number], rank: number) => (
    <div key={m.id} className={`pcol p${rank + 1}${m.id === r.mid ? ' me' : ''}`}>
      {rank === 0 && <Crown />}
      <div className="nick">{m.n}</div><div className="pts">{m.w} נק׳</div><div className="pblock">{rank + 1}</div>
    </div>
  );
  return (
    <div id="board" className={r.still ? 'still' : ''}>
      <div className="mystat">
        <div className="tier">הדרגה שלי: {r.tier.name}</div>
        <div className="msg">{r.message}</div>
        <div className="tierbar"><i style={{ width: r.tier.pct + '%' }} /></div>
        <small className="hint">{r.points} נקודות השבוע · {r.tier.next ? `עוד ${r.tier.need} לדרגת ${r.tier.next}` : 'זו הדרגה הגבוהה ביותר!'}</small>
      </div>
      <div className="podium">{[1, 0, 2].filter(rank => r.list[rank]).map(rank => column(r.list[rank], rank))}</div>
      {r.list.slice(3).map((m, i) => (
        <div key={m.id} className={'brow' + (m.id === r.mid ? ' me' : '')}>
          <span className="rk">{i + 4}</span>
          <span className="nm">{m.n}<small>{m.a}% נכון{m.s > 1 ? ` · רצף ${m.s} ימים` : ''}</small></span>
          <span className="bp">{m.w}</span>
        </div>
      ))}
    </div>
  );
}
