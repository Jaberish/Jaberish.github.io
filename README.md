# jaberish.github.io

The developer website for HutStacks' games, served by GitHub Pages at https://jaberish.github.io.
The store listings name it. It serves:

- `/`, the home page, with every game
- `/<game>/`, `/<game>/support/` and `/<game>/privacy/` for each game: the stores' Support and
  Privacy Policy URLs (and, if wanted, the Marketing URL)
- `app-ads.txt` at the root, which AdMob reads to verify every app on the account
- `/privacy/` and `/support/`: Midnight Snack Attack's pages at the addresses its store listings
  were first given, kept working

| Game | Support URL | Privacy Policy URL |
|---|---|---|
| Midnight Snack Attack | https://jaberish.github.io/midnight-snack-attack/support/ (or /support/) | https://jaberish.github.io/midnight-snack-attack/privacy/ (or /privacy/) |
| Viking Marble Shooter | https://jaberish.github.io/viking-marble-shooter/support/ | https://jaberish.github.io/viking-marble-shooter/privacy/ |

## Editing

Everything is built from `src/`. After changing anything there, rebuild, then commit and push:

```bash
node build.mjs
```

Each game has a folder in `src/` named for its address, with `game.json` (its name, a line about
it, its place in the list and its colors), `icon.png`, `support.txt`, and its privacy policy:

- **Midnight Snack Attack:** `privacy.txt`. It is also shown inside the game, from
  `src/ui/privacy.txt` in the MidnightSnackAttack repository: keep the two the same.
- **Viking Marble Shooter:** `privacy.md`, a copy of the game's own `PRIVACY.md` (which the game
  also shows). Don't edit it here: edit `PRIVACY.md`, then run `npm run site` in the
  VikingMarbleShooter repository (with this repository next to it as `../jaberish_github_io`),
  then `node build.mjs` here. That repository's tests fail while the copies differ.

In a `.txt` page the first line is the title, an all-caps line is a heading, `- ` lines are a
list and the rest are paragraphs.

To add a game, add its folder to `src/` and rebuild.
