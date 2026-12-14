// Text helpers.
export const fmt = n => Number(n).toLocaleString('en-US');
// Escape user-typed text before putting it into HTML.
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// A nickname: trimmed, single spaces, at most 16 characters.
export const cleanName = v => String(v || '').replace(/\s+/g, ' ').trim().slice(0, 16);
