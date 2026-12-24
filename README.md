# Quantum Arcade

The home page for [quantumarcade.win](https://quantumarcade.win), and the gateway that routes traffic to each game.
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

## Run games locally

Needs Docker. Start the gateway first, because it creates the network that games join:

```
docker compose -f gateway/compose.yml up -d
docker compose -f example-game/compose.yml up -d --build
```

The example game is then at http://example-game.localhost, and `npm run dev` shows its player count. To stop them,
games first:

```
docker compose -f example-game/compose.yml down
docker compose -f gateway/compose.yml down
```

The gateway needs port 80 on your machine.

## Add a game

Follow [docs/adding-a-game.md](docs/adding-a-game.md).
