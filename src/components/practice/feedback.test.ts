import { expect, test } from 'vitest';
import { ALLSUBS } from '../../questions/topics';
import { num, mc } from '../../questions/make';
import { NUDGE, hintLadder, missMessage } from './feedback';

test('the miss message changes with every try and then starts over', () => {
  expect(missMessage(1)).toBe('לא בדיוק. נסו שוב!');
  expect(new Set([1, 2, 3].map(missMessage)).size).toBe(3);
  expect(missMessage(4)).toBe(missMessage(1));
});

test('the ladder goes from a nudge to the first step to two steps', () => {
  const q = num('חשבו: 19 × 7', 133, 'מפרקים את 19:<br><span class="eq">10 × 7 = 70</span><br>מחברים: <span class="eq">133</span>');
  const l = hintLadder(q);
  expect(l).toHaveLength(3);
  expect(l[0]).toMatch(/לאט/);
  expect(l[1]).toBe('מפרקים את 19:');
  expect(l[2]).toBe('מפרקים את 19:<br><span class="eq">10 × 7 = 70</span>');
  expect(l.join('')).not.toContain('133');
});

test('equations keep their markup so they stay left-to-right', () => {
  const q = num('חשבו: 45 − 2 × 5', 35, 'קודם כפל: <span class="eq">2 × 5 = 10</span><br>אחר כך חיסור.');
  expect(hintLadder(q)[1]).toContain('<span class="eq">2 × 5 = 10</span>');
});

test('a step that states the answer is never used: the ladder is only generic nudges', () => {
  const n = num('ערך הספרה 3', 30000, 'הספרה 3 נמצאת במקום עשרות האלפים, לכן ערכה הוא <span class="eq">30,000</span>.');
  const l = hintLadder(n);
  expect(l).toHaveLength(3);
  expect(l.join('')).not.toContain('30,000');
  const m = mc('איזה גדול?', '16,884', ['16,848', '15,884'], 'משווים. לכן <span class="eq">16,884</span> גדול יותר.', { fixed: true });
  expect(hintLadder(m).join('')).not.toContain('16,884');
});

test('a second step that would give the answer is left out', () => {
  const q = num('חשבו: 3 + 4', 7, 'מחברים.<br>התשובה היא <span class="eq">7</span>.');
  expect(hintLadder(q)).toHaveLength(2);
});

test('no hint on any rung contains the answer, for every kind of generated question', () => {
  for (const level of [1, 2] as const) {
    for (const s of ALLSUBS) for (const g of s.gens) for (let i = 0; i < 40; i++) {
      const q = g(level);
      const answer = q.type === 'num' ? String(q.answer) : q.options.find(o => o.ok)!.h.replace(/<[^>]+>/g, '').replace(/,/g, '').trim();
      if (!answer) continue;                                   // a figure as the answer: no text to compare
      for (const hint of hintLadder(q)) {
        if (NUDGE.includes(hint)) continue;                    // fixed sentences, written by hand
        const plain = hint.replace(/<[^>]+>/g, ' ');
        const nums = (plain.match(/\d[\d,]*(?:\.\d+)?/g) || []).map(x => x.replace(/,/g, ''));
        if (q.type === 'num' || /^\d+(\.\d+)?$/.test(answer)) expect(nums, `${s.id}: ${hint}`).not.toContain(answer);
        else expect(plain.replace(/,/g, ''), `${s.id}: ${hint}`).not.toContain(answer);
      }
    }
  }
});
