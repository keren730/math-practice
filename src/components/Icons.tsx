// Inline SVG icons and the mascot.
const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const ICON = {
  menu: (
    <svg viewBox="0 0 24 24" {...line} strokeWidth={2}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></svg>
  ),
  progress: (
    <svg viewBox="0 0 24 24" {...line} strokeWidth={2.4}><path d="M5 20v-8M12 20V5M19 20v-9" /></svg>
  ),
  class: (
    <svg viewBox="0 0 24 24" {...line} strokeWidth={2}><path d="M8 4h8v5a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4" /><path d="M12 13v4M10 17h4M9 20h6" /></svg>
  ),
  me: (
    <svg viewBox="0 0 24 24" {...line} strokeWidth={2}><circle cx="12" cy="12" r="9" /><path d="M8.5 14.5c1.8 2 5.2 2 7 0" /><circle cx="9" cy="10" r=".7" fill="currentColor" /><circle cx="15" cy="10" r=".7" fill="currentColor" /></svg>
  ),
};

export const SpeakerOn = () => (
  <svg viewBox="0 0 24 24" {...line} strokeWidth={2} aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>
);
export const SpeakerOff = () => (
  <svg viewBox="0 0 24 24" {...line} strokeWidth={2} aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></svg>
);

/** The pencil's drawing in a 120 x 160 box, so other pictures can place it. */
export function MascotArt() {
  return (
    <>
      <rect x="40" y="8" width="40" height="20" rx="9" fill="#f28b9b" />
      <rect x="40" y="26" width="40" height="9" fill="#c5ccdf" />
      <rect x="40" y="35" width="40" height="76" fill="#ffd24a" />
      <rect x="40" y="35" width="11" height="76" fill="#f2b82c" />
      <rect x="69" y="35" width="11" height="76" fill="#ffe27a" />
      <polygon points="40,111 80,111 60,148" fill="#f6d3a8" />
      <polygon points="52,134 68,134 60,148" fill="#1b2b5e" />
      <circle cx="52" cy="62" r="4.5" fill="#1b2b5e" /><circle cx="68" cy="62" r="4.5" fill="#1b2b5e" />
      <circle cx="53.6" cy="60.4" r="1.4" fill="#fff" /><circle cx="69.6" cy="60.4" r="1.4" fill="#fff" />
      <circle cx="47" cy="74" r="4" fill="#ff9aa8" opacity=".75" /><circle cx="73" cy="74" r="4" fill="#ff9aa8" opacity=".75" />
      <path d="M52 76q8 10 16 0" stroke="#1b2b5e" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

export function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 120 160" aria-hidden="true">
      <MascotArt />
    </svg>
  );
}

export const LVICON = {
  1: (
    <svg viewBox="0 0 24 24"><path d="M4 20l1-4L16 5l3 3L8 19z" fill="#ffd24a" stroke="#1b2b5e" strokeWidth="1.6" strokeLinejoin="round" /><path d="M14 7l3 3" stroke="#1b2b5e" strokeWidth="1.6" /></svg>
  ),
  2: <Star fill="#ffe27a" />,
};

const STAR_PATH = 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z';
function Star({ fill, width = 1.6 }: { fill: string; width?: number }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} fill={fill} stroke="#1b2b5e" strokeWidth={width} strokeLinejoin="round" /></svg>;
}
export const Medal = () => <Star fill="#d4a017" width={1.5} />;

export function Crown() {
  return (
    <svg className="crown" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffd24a" stroke="#1b2b5e" strokeWidth="1.6" strokeLinejoin="round" /></svg>
  );
}
