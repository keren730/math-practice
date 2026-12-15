// A burst of confetti for a great result. Pure CSS: fixed, spread-out positions (no randomness in render).
const COLORS = ['var(--red)', 'var(--hl)', 'var(--ok)', 'var(--ink)', '#f28b9b', '#ffd24a'];

export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 29 + 7) % 100}%`, background: COLORS[i % COLORS.length],
          animationDelay: `${(i % 9) * 0.12}s`, animationDuration: `${2.4 + (i % 5) * 0.35}s`,
          transform: `rotate(${(i * 47) % 180}deg)`,
        }} />
      ))}
    </div>
  );
}
