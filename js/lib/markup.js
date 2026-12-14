// Inline math markup used inside question text (styled in css/style.css).
export const fr = (n, d) => `<span class="fr"><span class="n">${n}</span><span class="d">${d}</span></span>`;
export const mx = (w, n, d) => `<span class="mx"><b>${w}</b>${fr(n, d)}</span>`;
export const eq = s => `<span class="eq">${s}</span>`;
