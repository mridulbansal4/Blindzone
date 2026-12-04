# BlindZone Explorer (web)

A browser companion to the BlindZone Lens. It runs the **same engine**: `src/main.ts` imports `computeBlindGrid`, `levelAt`, `headlineFor`, `whereRelative`, `shouldChime` and the forklift's boxes straight from [`../Assets/Scripts/core/`](../Assets/Scripts/core). Nothing about the blind area is re-implemented here, so the numbers match the Lens and the unit tests: red 18.1 m² by default, 24.3 m² with the load, and a yellow band of 10.5 → 5.5 m² from a 175 to a 205 cm eye height.

It is two things on one page:

1. **A landing page** in the Parktrace editorial style (warm cream canvas, ink pill buttons, floating nav, circular feature cards), with the live 3D scene running inside the hero frame.
2. **An interactive demo** with one control: four chapters (Blind area, Walk in, Driver's eyes, Load). Each chapter shows at most one extra control, only where it matters (the eye-height slider, the load switch).

Everything in the 3D scene is drawn in code (concrete floor, paint, hazard chevrons, decals, pallets, cardboard, walls), so there are no image files or licences to track.

What you can do:
- **Overview**: orbit the forklift stand-in and see the blind area on the floor (red = a standing adult is hidden, amber = a crouching worker, yellow = only the floor).
- **Walk**: WASD or arrow keys, drag to look, or click the floor to walk there (on phones, a thumb stick). Step into red or amber and you get the chime and the same floor label as the Lens.
- **Stand on the marked point**: the "stand here" ring 3 m beyond the fork tips.
- **Driver's eyes**: sit at the driver's eye point and see why the strips are there.
- **Load on forks** and **driver eye height** (175–205 cm) recompute the zone.

This is not the Lens; it explores the same geometry. BlindZone is a training aid and never says a spot is safe.

## Run

```sh
cd web
npm install
npm run dev      # http://localhost:5178
npm run build    # type-checks (including the engine) and writes a static site to web/dist/
```

`dist/` is a plain static site (relative paths), so it can be hosted anywhere: GitHub Pages, Netlify, or opened from a local server.

Built with Vite 5.4 and three.js 0.170.
