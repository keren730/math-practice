# math-practice

A Hebrew (right-to-left) practice app for 4th-grade math, built around the *שבילים פלוס 10* and geometry workbooks.
Kids practise by topic, take a full test, see their progress, and can optionally compete on a class board.
It is a static site: no build step, no framework, hosted on GitHub Pages.

## Run, test, deploy

```bash
npm install      # once: eslint and jsdom (dev tools only, the site itself has no dependencies)
npm start        # serves http://localhost:8000
npm test         # unit tests + an end-to-end test that drives the real UI in jsdom
npm run lint     # eslint, catches missing imports and unused code
npm run stamp    # after changing any file under js/ or css/ (npm test fails if you forget)
```

The page uses ES modules, so open it through `npm start`, not by double-clicking `index.html`.

**Deploy:** push to `main`. GitHub Pages serves the repo as it is (`.nojekyll`).
`firestore.rules` is not deployed by Git: paste it into the Firebase console (Firestore, database `math-practice`, Rules) and publish.

## Structure

```
index.html            shell: head, #app, an import map and one module script (hashes added by tools/stamp.js)
css/style.css         all styles
js/
  start.js            entry point; main.js: boot()
  config.js           constants (practice length, localStorage key, Firebase config)
  settings.js         the practice level, read by generators through lv()
  state.js            shared state (progress, current practice, screen, pending invite) with setters
  storage.js          saving/loading in localStorage: progress, best scores, unfinished practice
  cloud.js            Firestore for the class board (the only thing stored in the cloud)
  lib/                random, format (esc, fmt, cleanName), markup (fractions, equations)
  questions/          generators per topic: decimal, arithmetic, fractions, geometry
                      topics.js (the curriculum and workbook pages), index.js (registry and question sets)
  model/              pure logic: stats.js (progress per subtopic, streaks), classboard.js (class codes, ranking)
  ui/                 shell.js (routing, history, nav), views.js (screens), class-view.js,
                      quiz.js (a practice), actions.js (buttons and page events), icons.js
tests/                *.test.js import the modules directly; app-flow.test.mjs drives the whole UI
tools/stamp.js        cache-busting hashes for index.html
firestore.rules       security rules for the class board
```

Rules of thumb: `lib/`, `questions/` and `model/` are pure (no DOM, no storage) and easy to test.
Screens are strings of HTML; every button has `data-act="name:arg"` and is handled in `ui/actions.js`.
Anything a kid types and then shows must go through `esc()`.

## Adding a question type

1. Write a generator in the matching `js/questions/*.js` file. It returns `num(...)` (typed answer) or `mc(...)` (multiple choice).
   Read the level with `lv()`: level 1 must stay within the workbook, level 2 may be a little harder.
2. Add it to a subtopic in `questions/topics.js` and to `GENS` in `questions/index.js`.
3. `npm test` checks every generator for well-formed output and the level 1 caps (place value under 100,000, multiplication and division about 200, fractions with denominators 2, 3, 4 and 6).

## Where data lives

- **On the device (localStorage):** name, level, answers per subtopic, practice log, best scores, an unfinished practice.
- **In the cloud (only if the kid joins a class):** a nickname and weekly numbers (points, accuracy, streak) under `classes/<class code>/members/<member id>`. The class code is the shared secret.
