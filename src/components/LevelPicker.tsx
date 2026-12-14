import { useApp } from '../state/AppContext';
import { LVICON } from './Icons';

// The two difficulty levels as big cards (welcome screen).
export function LevelCards() {
  const { level, setLevel } = useApp();
  return (
    <div className="lvcards">
      <button type="button" className={'lvc' + (level === 1 ? ' on' : '')} onClick={() => setLevel(1)}>{LVICON[1]}<b>כמו בחוברת</b><small>כמו התרגילים בחוברת</small></button>
      <button type="button" className={'lvc' + (level === 2 ? ' on' : '')} onClick={() => setLevel(2)}>{LVICON[2]}<b>אתגר</b><small>קצת יותר קשה</small></button>
    </div>
  );
}
