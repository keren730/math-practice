import { expect, test } from 'vitest';
import { ALLSUBS } from '../../questions/topics';
import { num, mc } from '../../questions/make';
import { hintFor, missMessage } from './feedback';

test('the miss message changes with every try and then starts over', () => {
  expect(missMessage(1)).toBe('לא בדיוק. נסו שוב!');
  expect(new Set([1, 2, 3].map(missMessage)).size).toBe(3);
  expect(missMessage(4)).toBe(missMessage(1));
});

test('the hint is the first step of the explanation when it does not give the answer', () => {
  const q = num('חשבו: 19 × 7', 133, 'מפרקים את 19:<br><span class="eq">10 × 7 = 70</span><br>מחברים: <span class="eq">133</span>');
  expect(hintFor(q, 2)).toBe('מפרקים את 19:');
  const eq = num('חשבו: 45 − 2 × 5', 35, 'קודם כפל: <span class="eq">2 × 5 = 10</span><br>אחר כך חיסור.');
  expect(hintFor(eq, 2)).toContain('<span class="eq">2 × 5 = 10</span>');     // keeps the markup that keeps equations left-to-right
});

test('a first step that states the answer is replaced by a generic nudge', () => {
  const n = num('ערך הספרה 3', 30000, 'הספרה 3 נמצאת במקום עשרות האלפים, לכן ערכה הוא <span class="eq">30,000</span>.');
  expect(hintFor(n, 2)).not.toContain('30,000');
  expect(hintFor(n, 2)).toMatch(/שוב|דף|שלב/);
  const m = mc('איזה גדול?', '16,884', ['16,848', '15,884'], 'משווים. לכן <span class="eq">16,884</span> גדול יותר.', { fixed: true });
  expect(hintFor(m, 2)).not.toContain('16,884');
});

test('a hint never contains the answer, for every kind of generated question', () => {
  for (const level of [1, 2] as const) {
    for (const s of ALLSUBS) for (const g of s.gens) for (let i = 0; i < 40; i++) {
      const q = g(level);
      const hint = hintFor(q, 2);
      const answer = q.type === 'num' ? String(q.answer) : q.options.find(o => o.ok)!.h.replace(/<[^>]+>/g, '').replace(/,/g, '').trim();
      if (!answer) continue;                                   // a figure as the answer: no text to compare
      const nums = (hint.replace(/<[^>]+>/g, ' ').match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,/g, ''));
      if (q.type === 'num') expect(nums, `${s.id}: ${hint}`).not.toContain(answer);
      else if (/^\d+(\.\d+)?$/.test(answer)) expect(nums, `${s.id}: ${hint}`).not.toContain(answer);
      else expect(hint.replace(/<[^>]+>/g, '').replace(/,/g, ''), `${s.id}: ${hint}`).not.toContain(answer);
    }
  }
});
