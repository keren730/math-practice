// Units and names shared by several question generators.
import { pick } from '../lib/random.js';

export const SM = 'ס״מ', SMR = 'סמ״ר', NIS = 'ש״ח';
export const GIRLS = ['דנה', 'מיה', 'נועה', 'יעל', 'תמר', 'שירה'], BOYS = ['איתי', 'נועם', 'עומר', 'יונתן', 'גיא', 'אורי'];
export const person = () => { const f = Math.random() < .5; return { n: pick(f ? GIRLS : BOYS), f }; };
