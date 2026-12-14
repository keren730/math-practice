// Random helpers.
export const R = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T>(a: readonly T[]): T => a[R(0, a.length - 1)];
export const shuffle = <T>(a: readonly T[]): T[] => {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) { const j = R(0, i); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
// Random code from an alphabet without look-alike characters (used for class codes and member ids).
export function newCode(): string {
  const al = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint8Array(24);
  crypto.getRandomValues(b);
  return Array.from(b, x => al[x % al.length]).join('');
}
