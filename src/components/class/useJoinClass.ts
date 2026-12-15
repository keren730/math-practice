// Joining or creating a class: validation, the "does this class exist?" check, and the message to show.
import { useRef, useState } from 'react';
import { getDriver } from '../../cloud';
import { CLASS_RE, normClass } from '../../model/classboard';
import { cleanName } from '../../lib/format';
import { newCode } from '../../lib/random';
import { useApp } from '../../state/AppContext';

export function useJoinClass() {
  const { progress, enterClass } = useApp();
  const [nick, setNick] = useState(progress.name || '');
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const nickInput = useRef<HTMLInputElement>(null);

  // The nickname, or '' after showing what is missing.
  const checkedNick = () => {
    const n = cleanName(nick);
    if (!n) { nickInput.current?.focus(); setMessage('איך נקרא לכם בלוח? כתבו כינוי'); }
    return n;
  };
  // Does a class with this code exist? null when we could not find out (the message says why).
  const classExists = async (c: string): Promise<boolean | null> => {
    setMessage('בודקים…');
    const d = await getDriver();
    if (!d) { setMessage('אין חיבור לענן כרגע. נסו שוב בעוד רגע'); return null; }
    try { return await d.exists(c); } catch { setMessage('לא הצלחנו לבדוק את הקוד. נסו שוב'); return null; }
  };

  const api = {
    nick, setNick, code, setCode, message,
    async join() {
      const n = checkedNick(); if (!n) return;
      const c = normClass(code);
      if (!CLASS_RE.test(c)) return setMessage('הקוד הוא 4 עד 20 אותיות וספרות. בדקו שהקלדתם אותו נכון');
      const exists = await classExists(c);
      if (exists === null) return;
      if (!exists) return setMessage('לא מצאנו כיתה עם הקוד הזה');
      void enterClass(c, n);
    },
    async create() {
      const n = checkedNick(); if (!n) return;
      let c = normClass(code);
      if (!code.trim()) c = newCode().slice(0, 8);          // no code typed: a random one
      else {
        if (!CLASS_RE.test(c)) return setMessage('הקוד הוא 4 עד 20 אותיות וספרות');
        const exists = await classExists(c);
        if (exists === null) return;
        if (exists) return setMessage('כבר קיימת כיתה עם הקוד הזה. אם היא שלכם, לחצו על הצטרפות');
      }
      void enterClass(c, n);
    },
  };
  return [api, { nickInput }] as const;
}
