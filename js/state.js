// Shared app state. Other modules read these live bindings; only the setters change them.
export let ST = { a: {}, log: [], days: {} };   // saved progress: answers per subtopic, practice log, days, points, name, level, class
export const setST = v => { ST = v; };
export let BEST = {};                           // best score per subtopic
export const setBEST = v => { BEST = v; };
export let S = null;                            // the practice in progress
export const setS = v => { S = v; };
export let SCREEN = '', SARG = null;            // current screen and its argument
export const setScreen = s => { SCREEN = s; };
export const setRoute = (s, a) => { SCREEN = s; SARG = a; };
export let INVITE = '';                         // class code from an invite link that has not been accepted yet
export const setInvite = v => { INVITE = v; };
