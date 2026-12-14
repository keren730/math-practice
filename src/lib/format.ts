// Text helpers.
export const fmt = (n: number | string): string => Number(n).toLocaleString('en-US');
// A nickname: trimmed, single spaces, at most 16 characters.
export const cleanName = (v: unknown): string => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);
