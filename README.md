# Quantum Arcade

The home page for [quantumarcade.win](https://quantumarcade.win), and later the gateway that routes traffic to each game.
The full design is in [quantumarcade_spec.md](quantumarcade_spec.md). The rules every game follows are in
[quantumarcade_game_spec.md](quantumarcade_game_spec.md).

## Develop

Needs Node 24 or newer.

```
npm install
npm run dev        # home page, with games expected at http://<slug>.localhost
npm run dev:mock   # home page with pretend games: busy, empty, down, slow and coming soon
```

Before opening a pull request, run the same checks as GitHub:

```
npm run check
npm test
npm run build      # output in build/
```

## Add a game to the home page

Add an entry to [src/lib/games.ts](src/lib/games.ts) and a 16:9 thumbnail to `static/games/`. `npm test` checks both.
