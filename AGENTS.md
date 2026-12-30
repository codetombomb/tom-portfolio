# Garage Shift

Garage Shift is a playable portfolio built with Phaser 3, TypeScript and Vite.
Keep the path from player input to on-screen behavior easy to follow.

## Architecture

- `game/main.ts` handles the title menu and starts or stops the game.
- `game/garage.ts` coordinates scene setup, scoring and the per-frame update loop.
- `game/player.ts` handles keyboard input, movement and jumping.
- `game/animation.ts` selects sprite frames based on player state.
- `game/layout.ts` defines dimensions, platform positions and gear placement.
- `game/level.ts` builds platforms and collectibles and defines landing rules.
- `game/scenery.ts` draws the garage and skyline.

## Readability

- Give each function one clear job. Use descriptive names, with `x` and `y` for coordinates.
- Prefer explicit conditions over nested ternaries, chained assignments and boolean arithmetic.
- Name gameplay settings and include units where useful, such as `RUN_FRAME_MS`.
  Keep drawing coordinates close to the shapes they describe.
- Explain non-obvious decisions in comments. Introduce abstractions only when they simplify the code.

## Verification

For gameplay changes, run the type check and production build from the repository root.

```sh
npx tsc --noEmit --strict --skipLibCheck --target es2022 --moduleResolution bundler --module esnext game/main.ts
npm run build
```

Use `npm start` to preview the game at `http://localhost:3000`. Exercise the affected
controls in the browser when possible. Report what changed, where to follow the
logic and which checks passed or remain unverified.

## Git workflow

Leave branching, staging, commits, pushes and merges to the developer unless explicitly requested.
