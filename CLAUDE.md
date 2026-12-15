# math-practice

Hebrew (right-to-left) math practice app for a 4th grader, built around the *שבילים פלוס 10* workbook.
Topics, a full 40-question test, progress, and an optional class board (Firestore).
React 19 + TypeScript + Vite, deployed to GitHub Pages at `/math-practice/` by `.github/workflows/deploy.yml` on every push to `main`.
`README.md` has the longer version.

## Users

4th graders (age 9-10): the owner's daughter and her classmates, on phones and tablets, in Hebrew (RTL).
They practise before tests and as routine during the school year, alone and often in a hurry.
They use it at home, never in class, so sound is welcome (keep a mute toggle, and respect the device's silent mode).
Nobody forces them to use it: if it feels like a worksheet they will stop. Decide every change for them:

- **Clear in 3 seconds:** one obvious next action per screen, short Hebrew, no jargon, big tap targets (44px+).
- **Effort is rewarded, mistakes are safe:** celebrate success and trying again; a wrong answer is never shaming.
- **Short sessions:** a practice is 12 questions (about 5 minutes); stopping and resuming must be easy.
- **A reason to come back:** streaks, weekly class points and visible progress, with no pressure or dark patterns.
- **Safe:** a nickname and weekly numbers only; no real names, chat or free-text sharing.
- **Workbook-true:** level 1 stays within the *שבילים פלוס 10* workbook; level 2 is a manageable challenge.

## Commands

```bash
npm start            # dev server: http://localhost:5173/math-practice/
npm run lint         # ESLint (typescript-eslint + react-hooks)
npm run typecheck    # tsc --noEmit
npm test             # Vitest (jsdom), runs once
npm run check        # lint + typecheck + tests, the same gate CI uses
npm run build        # typecheck + production build into dist/
```

Run a single test file: `npx vitest run src/state/appState.test.ts`.

## Structure

```
src/
  state/        appState.ts (pure reducer: progress, best scores, level), useRouter.ts (history-based screens,
                invites), useClassSync.ts, AppContext.tsx (combines them; components call useApp())
  components/   one file per screen; practice/, class/, home/ and times/ have render-only components and their hooks
                (practice/summary.ts and feedback.ts are pure: what a finished practice earned; miss messages and the hint ladder)
  questions/    question generators per topic, topics.ts (curriculum + workbook pages), times.ts (multiplication facts as
                questions + the trick per table; practice ids `times` and `times:7`), session.ts (also twinOf:
                a "your turn" question after a shown solution; twins are never counted or scored)
  model/        pure logic: stats.ts (per-subtopic status, streaks), classboard.ts (codes, ranking, ranks),
                recommend.ts (next practice, daily goal), badges.ts (earned once, kept in the progress),
                times.ts (multiplication facts: boxes, due days, picking a round; saved in the progress as `times`)
  lib/          random, format, markup (fractions/equations as HTML), sound.ts (Web Audio effects, mute setting)
  storage.ts    localStorage (keys start with `mivdak-d4-v1`, do not rename: it would wipe saved progress)
  cloud.ts      Firestore behind a small CloudDriver; tests inject a fake (src/test/fakeCloud.ts)
  types.ts, config.ts, styles.css (one file, all styles)
public/         manifest and icons.   firestore.rules: published by hand in the Firebase console, not by CI
```

## Conventions

- **Logic in hooks, JSX in components.** A component calls its hook (`usePractice`, `useQuestion`, `useJoinClass`,
  `useRanking`) and returns markup. Hooks that return refs return them as a separate tuple element
  (`[api, { inputRef }]`) so the react-hooks lint rule stays happy.
- **State changes go through the reducer** in `state/appState.ts` (pure: no storage, timers or randomness; pass
  `now` and ids in the action). Persistence and cloud sync are effects in the provider.
- **No router library, no state library.** A `Route` object lives in `history.state`.
- **`model/`, `questions/` and `lib/` (except `sound.ts`) are pure** (no DOM, no storage). Generators take the level as an argument
  (`Level` 1 = like the workbook, 2 = challenge) and return `num(...)` or `mc(...)`.
- **Level 1 must stay within the workbook:** place value below 100,000, multiplication/division about 200,
  fractions with denominators 2, 3, 4, 6. `questions.test.ts` enforces this.
- **Question text, explanations and figures are trusted HTML** from the generators, rendered with `<Html>`.
  Anything a kid types (names, class codes) is rendered as normal JSX text, never as HTML.
- **Naming:** components `PascalCase.tsx`, hooks `useThing.ts`, everything else `camelCase.ts`; tests sit next
  to the code as `*.test.ts(x)`. User-facing text is Hebrew, code and comments are English.
- **Styling:** plain CSS in `src/styles.css`, class names (`.tile`, `.btn`, `.card`), CSS variables for the
  notebook theme (`--ink`, `--paper`, `--red`, `--hl`). RTL by default. It is an app-like fixed viewport
  with a bottom nav, so check phone width (375px) for any UI change.
- **Privacy:** only a nickname and weekly numbers may go to the cloud, never a real name or progress details.
- **Tests:** UI tests use Testing Library with `renderApp()` from `src/test/render.tsx`; mock the cloud with
  `setCloudDriver(fakeCloud().driver)`. Add a test with every behaviour change.

## Definition of done

Before you finish any task, run `npm run check` (lint, typecheck, tests) and fix everything until it all passes.
Keep `README.md` and this file in step with the code: if you add, move or rename a folder or module, change a
command, or add a saved setting, update their Structure / Commands / data sections in the same task.
Do not report a task as done with failing checks, and do not skip or weaken a test to get green. If the change
touches the UI, also look at it in the browser at phone size. Do not commit or push unless asked.
