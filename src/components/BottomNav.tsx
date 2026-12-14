import { useApp } from '../state/AppContext';
import { ICON } from './Icons';

const TABS = [['menu', 'תרגול'], ['progress', 'התקדמות'], ['class', 'הכיתה'], ['me', 'אני']] as const;

export function BottomNav({ current }: { current: 'menu' | 'progress' | 'class' | 'me' }) {
  const { go } = useApp();
  return (
    <nav className="nav">
      {TABS.map(([k, label]) => (
        <button key={k} className={current === k ? 'on' : ''} aria-label={label} onClick={() => go({ s: k }, 'replace')}>
          {ICON[k]}<span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
