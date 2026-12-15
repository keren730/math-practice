import { useMuted } from '../state/useMuted';
import { SpeakerOff, SpeakerOn } from './Icons';

// A small round button to turn sounds on and off (used in the practice bar).
export function SoundToggle() {
  const [muted, setMuted] = useMuted();
  return (
    <button className="iconbtn snd" aria-label={muted ? 'להפעיל צלילים' : 'להשתיק צלילים'} aria-pressed={!muted} onClick={() => setMuted(!muted)}>
      {muted ? <SpeakerOff /> : <SpeakerOn />}
    </button>
  );
}
