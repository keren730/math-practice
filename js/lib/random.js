// Random helpers.
export const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = a => a[R(0, a.length - 1)];
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Random code from an alphabet without look-alike characters (used for class codes and member ids).
export function newCode() { const al = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint8Array(24); crypto.getRandomValues(b); return Array.from(b, x => al[x % al.length]).join(''); }
