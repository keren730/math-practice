// The practice level: 1 = like the workbook (default), 2 = challenge (a bit harder).
// Question generators read it through lv(); the UI changes it through setLv().
let level = 1;
export const lv = () => level;
export function setLv(v) { level = v === 2 ? 2 : 1; }
