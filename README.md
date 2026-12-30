# CatchFables

A daily puzzle for children, about ages 5 to 12, and younger with a grown-up reading along. A friendly robot answers questions, and the child checks it: spotting wrong answers, nonsense and made-up facts. It is one of three Young Learners games in the Fables family, built on [FablesCore](https://github.com/Collegeville/FablesCore).

> **Spoiler notice:** the puzzles and their answers are open content, and you're welcome to browse them. Reading ahead will spoil your own fun, so play first: [play CatchFables](https://collegeville.github.io/CatchFables/).

## Status: live

CatchFables went live with its first daily puzzle on 2026-12-10. As of 2026-12-30 it has 60 days of daily puzzles (**through 2027-02-07**, each at both levels) and 100 Unlimited puzzles: edition 1, 28 days through 2027-01-06, and edition 2, 32 more. When the daily puzzles run out, FablesCore replays the collection until new weeks are added. Edition 2 added 48 facts to `facts.json`, each resting on a source already checked for edition 1. Mike asked on 2026-12-30 for new entries to be accepted on his behalf; he reads them as he plays, and each is marked `"edition": 2` in `data/`.

## How it plays

Each day has a round of three puzzles of one kind; Sunday has one of each. Monday to Thursday are the four kinds in order, and Friday and Saturday repeat two of them, rotating weekly. Unlimited has more of every kind.

1. **Is the robot right?** The robot counts, adds, compares or rhymes, and is sometimes wrong.
2. **Does that make sense?** Two pictures, one silly: a mouse heavier than an elephant.
3. **Real or made-up?** The robot says a fact; half are real, and every one is sourced.
4. **Spot the made-up picture.** One of two drawings has something that couldn't happen.

There are two levels, **Early reader** (about 5 to 7) and **Big kid** (about 8 to 12), and every daily puzzle is built at both. Buttons are big and tap-only, and the browser's own voice can read everything aloud. A wrong answer gets "Let's look again" and one more try. Every puzzle played earns a star, right or wrong (FablesCore's `effort: true`): no timers, no streaks to lose, and no score shown to the child. [For grown-ups](https://collegeville.github.io/CatchFables/grown-ups.html) explains what each kind teaches.

Screenshots of a round on a phone and a laptop, in light and dark themes, are in [docs/screenshots](docs/screenshots).

## How the puzzles are made and checked

`node tools/build-bank.js` writes `puzzles/bank.js` and `review.html`, a page with every puzzle at both levels, its pictures, the answer and the explanation. Every answer is worked out by code (arithmetic, a ten-times size gap, a picture with exactly one tell) or read from a reviewed table in `data/`, and then worked out again by a separate checker before the bank is written. The tables are `facts.json` (every fact sourced), `sizes.json` (sourced weights and sizes) and `rhymes.json`; `node tools/review-data.js` checks them and writes `review-data.html` for reading them. Prompts are at most 20 words for Early reader and 35 for Big kid.

## Publishing

`.github/workflows/publish.yml` runs just after midnight US Central every day, on every push to `main`, and on demand. It runs the tests, builds `dist/` with `tools/build-site.js`, and deploys to GitHub Pages. Only daily puzzles through today are published. `test/fixtures/bank-v1.json` pins the first edition, so later editions can never change a published puzzle. To add weeks, add an edition after the last one (like `EDITION_2` in `tools/build-bank.js`), and pin the bank as it was in a new fixture.

## FablesCore

The `fables-core` folder is a copy of FablesCore (see `fables-core/VERSION`). The **Update FablesCore** workflow checks weekly for a newer release and opens a pull request with it.

## One-time settings (on the GitHub website)

1. **Settings > Pages > Source:** choose **GitHub Actions**.
2. **Settings > Actions > General > Workflow permissions:** tick **Allow GitHub Actions to create and approve pull requests**.

## Tests

`npm test` rebuilds the bank and checks it matches, that every answer passes the checker, the word limits, the ten-times pairs, the sources, that every data table is marked reviewed, that the game gives stars for playing, that nothing is loaded from other sites, and the published-site build.

## Privacy

Nothing is sent anywhere. Progress stays in the browser on the device. Each child picks a picture to play as (FablesCore's players, shared by the Young Learners games); the list of players, with an optional nickname a grown-up can add, stays on the device too. No accounts, ads, trackers, or fonts from other sites, and the game never uses a microphone or camera. The one recording slot, `audio/intro.m4a`, is for Michael's own voice.

## License

Code is under the [MIT License](LICENSE). Documents, written content, images (including the robots and pictures), audio, and video are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); see [LICENSE-CONTENT](LICENSE-CONTENT). © 2026 Michael A. Heroux.

## Image policy

No photos or likenesses of any real person, living or dead, appear in this repo or on anything built from it. Every picture, including the robots, is an original drawing created together with Claude, so Michael A. Heroux owns them and they are licensed CC BY 4.0. Any exception needs Michael's explicit approval for that specific case. Future contributors, including AI coding sessions, must follow this policy.
