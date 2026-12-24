# Adding a game

The rules a game must follow are in [quantumarcade_game_spec.md](../quantumarcade_game_spec.md).
[example-game](../example-game/) is a small working example of them.

## 1. Set up the game's containers

In the game's own repo, using [example-game/compose.yml](../example-game/compose.yml) as a guide:

- [ ] Join the external network `arcade`.
- [ ] Start the name of every service on that network with the slug, such as `mygame-web`. Service names are hostnames
      there, so two games with a service called `web` would receive each other's traffic.
- [ ] Keep databases off the `arcade` network.
- [ ] Publish no ports.
- [ ] Set `mem_limit` and `restart: unless-stopped`.

## 2. Add the route

- [ ] Copy [gateway/games/example-game.caddy](../gateway/games/example-game.caddy) to `gateway/games/<slug>.caddy` and
      change the slug, container names and ports.
- [ ] Send `/arcade/status` to the container that knows the player count.
- [ ] Load the new route without restarting the gateway. From `gateway/`:

  ```
  docker compose exec caddy caddy reload
  ```

  This briefly disconnects WebSockets in every game, so in production do it when few people are playing.

## 3. Add it to the home page

- [ ] Add a 16:9 thumbnail to `static/games/`.
- [ ] Add an entry to [src/lib/games.ts](../src/lib/games.ts) with the state `hidden`.
- [ ] Run `npm test`.

## 4. Try it locally

- [ ] `http://<slug>.localhost` loads, and its WebSockets connect.
- [ ] `http://<slug>.localhost/arcade/status` counts players correctly.
- [ ] With the entry temporarily set to `live`, the card shows the player count, and "Offline" when the game is stopped.

## 5. Go live

- [ ] Finish the launch checklist in the game spec.
- [ ] Change the entry to `live`.
