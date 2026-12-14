// Inline math markup used inside question text (styled in styles.css).
export const fr = (n: number | string, d: number | string): string => `<span class="fr"><span class="n">${n}</span><span class="d">${d}</span></span>`;
export const mx = (w: number, n: number, d: number): string => `<span class="mx"><b>${w}</b>${fr(n, d)}</span>`;
export const eq = (s: string): string => `<span class="eq">${s}</span>`;
