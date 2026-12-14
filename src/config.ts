// App-wide constants and the Firebase settings used by the class board.
export const KEY = 'mivdak-d4-v1';   // prefix of every localStorage key (kept so saved progress survives updates)
export const QN = 12;                // questions in a practice
export const QM = 40;                // questions in the full test

// Firebase web config. It only identifies the project and is public by design;
// who can read or write what is decided by firestore.rules.
export const FIREBASE = {
  apiKey: 'AIzaSyA2ZVy4ywVC4uSk9Pp8NMjcRH5qFo2Sj1E',
  projectId: 'piggy-bank-66b8c',
  appId: '1:304559144062:web:ef47dd3bd59a95baa66c2f',
};
export const FB_DB = 'math-practice';   // dedicated Firestore database (separate from other databases in the project)
export const CLOUD_ON = () => !!(FIREBASE.projectId && FIREBASE.apiKey);
