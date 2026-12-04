# Dead Week: Finals Grimoire

A spooky, game-like study planner for finals week. Track your subjects and exam dates, level up as you study, and survive Dead Week.

Runs entirely in the browser. There is no backend, and all data is saved in `localStorage`.

## Pages

- **Grimoire**: dashboard with your curse level, subjects, feats, rituals and XP.
- **Tombstones**: the "Graveyard of Finals" with a card for every subject and exam.
- **Haunted Cauldron**: an animated cauldron with a focus/break timer and potions you brew with XP.
- **Witching Hour**: exam countdown, daily exam cards, workload panel, moon-phase strip and survival tips.
- **Coven Study Hub**: study rooms, live ghosts, whispers, a Casper study buddy and a leaderboard.

## Tech stack

React 19, TypeScript, Vite, Vitest, Testing Library and fast-check (property-based tests).

## Getting started

Requires [Node.js](https://nodejs.org/) 20 or newer.

```bash
git clone https://github.com/Nasreena847/dead-week.git
cd dead-week
npm install
npm run dev
```

Then open the URL that Vite prints (usually http://localhost:5173).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the test suite once |
| `npm run lint` | Run ESLint |

## Data and mock content

Subjects, exam dates, XP and progress are real and stored in your browser (`dead-week:grimoire`, `dead-week:subjects`, `dead-week:coven`). Clearing site data resets the app.

Some content is mock data for demonstration: other ghosts and leaderboard rows in the Coven Study Hub, study-room ghost counts, and the exam location, time and fun facts shown on Witching Hour cards. These are marked with `MOCK` comments in the source.

## License

[MIT](LICENSE)
