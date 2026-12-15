# math-practice

A Hebrew (right-to-left) practice app for 4th-grade math, built around the *שבילים פלוס 10* and geometry workbooks.
Kids practise by topic, take a full test, see their progress, and can optionally compete on a class board.

React + TypeScript, built with Vite, hosted on GitHub Pages: https://keren730.github.io/math-practice/

## Run, test, deploy

```bash
npm install        # once
npm start          # dev server with hot reload: http://localhost:5173/math-practice/
npm test           # Vitest: unit tests + UI tests that drive the real app in jsdom
npm run lint       # ESLint (TypeScript, React hooks)
npm run typecheck  # tsc --noEmit
npm run check      # lint + typecheck + tests, what the deploy runs
npm run build      # production build into dist/ (npm run preview serves it)
```

**Deploy:** push to `main`. The workflow in `.github/workflows/deploy.yml` lints, type-checks, tests, builds and publishes `dist/` to GitHub Pages.
It needs a one-time setting: repository Settings, Pages, Build and deployment, Source: **GitHub Actions**.
Built files are not committed. The Vite `base` is `/math-practice/` (see `vite.config.ts`); change it if the repository is renamed.

`firestore.rules` is not deployed by Git: paste it into the Firebase console (Firestore, database `math-practice`, Rules) and publish.

## Structure

```
index.html              Vite entry (head, fonts, manifest, #app)
public/                 copied as they are: manifest, icons
src/
  main.tsx              mounts <AppProvider><App/></AppProvider>
  styles.css            all styles
  config.ts             constants (practice length, localStorage key, Firebase config)
  types.ts              Question, Progress, Run, class board types
  storage.ts            localStorage: progress, best scores, level, unfinished practice; pure updates (recordAnswer)
  cloud.ts              Firestore for the class board behind a small CloudDriver (the Firebase SDK loads on demand)
  state/                appState.ts (reducer: progress, best scores, level), useRouter.ts (history-based screens, invites),
                        useClassSync.ts (keeps this kid's board entry fresh), AppContext.tsx (puts them together: useApp())
  components/           one file per screen: Welcome, Home, Topic, Progress, Me
    home/               TodayCard (streak, points, goal, recommended practice), BadgeShelf, useToday (logic)
    times/              multiplication-table mode: TimesScreen (the trail), TimesPicture (the mascot picture that appears as facts are
                        learned), TimesStation (a table's trick, the 10×10 table with its row highlighted, counting along with notes, play button),
                        MultiplicationTable, useTimes, useStation
    practice/           Practice (container), QuestionCard, Result and Confetti (render only), usePractice and useQuestion (logic),
                        summary.ts (what a finished practice earned: points, streak, new best, new badges),
                        feedback.ts (miss messages and the hint ladder, which never gives the answer away),
                        session.ts (practice state; twins are not counted: regularCount, position, canTwin)
    class/              ClassTab (render only), useJoinClass, useRanking, useBoard, useCopy (logic)
  lib/                  random, format, markup (fractions, equations); sound.ts (Web Audio effects, counting notes + mute setting)
  questions/            generators per topic (decimal, arithmetic, fractions, geometry),
                        topics.ts (the curriculum and workbook pages), index.ts (registry, question sets),
                        session.ts (build a practice from an id; twinOf: a "your turn" question after a shown solution),
                        times.ts (multiplication facts as questions: direct and missing number, the trick for each table)
  model/                pure logic: stats.ts (progress per subtopic, streaks), classboard.ts (class codes, ranking),
                        recommend.ts (what to practise next, daily goal), badges.ts (earned once, kept),
                        times.ts (the 55 multiplication facts: boxes 0-4, due days, which facts are "hers", picking a round)
  test/                 test helpers: renderApp, an in-memory fake Firestore
```

Rules of thumb:
- `questions/` and `model/` (and `lib/` except `sound.ts`) are pure (no DOM, no storage) and easy to test. Generators take the level as an argument.
- Question text, explanations and figures are HTML produced by the generators and rendered with `<Html>`.
  Anything a kid types is rendered as normal JSX text, which React escapes.
- Logic lives in hooks, components only render: a component calls its hook (`usePractice`, `useQuestion`, `useJoinClass`, `useRanking`) and returns JSX.
- There is no router library: screens are a `Route` value kept in the browser history, so the phone's back button works (`state/useRouter.ts`).
- Tests sit next to the code (`*.test.ts`, `*.test.tsx`). The UI tests use Testing Library and a fake cloud instead of Firestore.

## Adding a question type

1. Write a generator in the matching `src/questions/*.ts` file. It takes the level and returns `num(...)` (typed answer) or `mc(...)` (multiple choice).
   Level 1 must stay within the workbook, level 2 may be a little harder.
2. Add it to a subtopic in `questions/topics.ts` and to `GENS` in `questions/index.ts`.
3. `npm test` checks every generator for well-formed output and the level 1 caps (place value under 100,000, multiplication and division about 200, fractions with denominators 2, 3, 4 and 6).

## Where data lives

- **On the device (localStorage):** name, level, answers per subtopic, practice log, best scores, earned badges, multiplication facts (box and due day per fact), the sound on/off setting, an unfinished practice.
  The keys did not change in the move to React, so progress saved earlier is still there.
- **In the cloud (only if the kid joins a class):** a nickname and weekly numbers (points, accuracy, streak) under `classes/<class code>/members/<member id>`. The class code is the shared secret.
