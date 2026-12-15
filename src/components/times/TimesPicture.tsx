import { MascotArt } from '../Icons';

// The pencil in a meadow, hidden under a 10 x 10 cover. Every fact she masters removes its square
// (and its mirror: 4 x 7 and 7 x 4), so the picture appears as she learns. The squares carry no numbers.
export function TimesPicture({ grid, painted, total }: { grid: boolean[][]; painted: number; total: number }) {
  return (
    <div className="tpic" role="img" aria-label={`התמונה שלי: ${painted} מתוך ${total} עובדות כפל`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <rect width="100" height="100" fill="#cfe8ff" />
        <circle cx="84" cy="15" r="8" fill="#ffd24a" />
        <g fill="#fff"><ellipse cx="20" cy="20" rx="11" ry="5" /><ellipse cx="29" cy="16" rx="8" ry="5" /><ellipse cx="62" cy="30" rx="9" ry="4" /></g>
        <ellipse cx="25" cy="94" rx="48" ry="17" fill="#9bd18a" /><ellipse cx="80" cy="96" rx="45" ry="16" fill="#7fc17a" />
        <g transform="translate(17 5) scale(.55)"><MascotArt /></g>
        <g><circle cx="12" cy="84" r="2.4" fill="#f28b9b" /><circle cx="19" cy="90" r="2.4" fill="#ffd24a" /><circle cx="86" cy="82" r="2.4" fill="#f28b9b" /><circle cx="92" cy="90" r="2.4" fill="#fff" /></g>
      </svg>
      <div className="tgrid" aria-hidden="true">
        {grid.flatMap((row, r) => row.map((on, c) => <i key={r + '-' + c} className={on ? 'on' : ''} />))}
      </div>
    </div>
  );
}
