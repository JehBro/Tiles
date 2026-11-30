# Tiles

A static website showing a 140 × 80 grid of tiles that together form a picture.
Click a tile to play tic-tac-toe against the site. Win, and you choose the tile's
new color from an 11-color palette. Lose or draw, and you close the window and try
again.

## Run locally

ES modules do not load from `file://`, so serve the folder over HTTP:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

## Deploy to GitHub Pages

Push the folder to a repository and enable Pages on the branch root. There is no
build step.

## Project layout

```
index.html            page shell (canvas + game dialog)
css/style.css         page and dialog styles
js/config.js          grid size, timings, AI error rate, storage backend
js/palette.js         the 11 tile colors
js/image.js           procedural initial picture
js/grid.js            canvas rendering, hit testing, hover
js/ai.js              tic-tac-toe rules and the site's player
js/game.js            game dialog and color picker
js/storage/index.js   storage backend selection
js/storage/local.js   localStorage backend (default)
js/storage/supabase.js  shared backend through Supabase REST
supabase/schema.sql   table and policies for the Supabase backend
tools/calibrate.mjs   AI difficulty calibration
```

## Game rules

- Who plays first is a 50/50 coin flip for every game.
- The visitor plays `X`, the site plays `O`.
- The site waits 0.6–1.4 s before each move.
- A draw counts as a loss.
- After a win the board fades out and the color picker appears. The visitor must
  pick a color and confirm. The tile then flashes through random colors for about
  1.5 s and settles on the chosen color.

## Difficulty

The site plays an optimal (minimax) move, except with probability
`CONFIG.ai.errorRate` where it plays a random legal move. The value is fixed and
calibrated by simulation against a typical-visitor model (takes a winning move 90%
of the time, blocks a threat 80% of the time, otherwise favors center and corners)
so that this visitor wins about 2/3 of the games, draws counted as losses.

To recalibrate (for example with another target):

```bash
node tools/calibrate.mjs 0.6667
```

## Storage

Colors that differ from the initial picture are stored through a small interface
(`load`, `save`, `subscribe`) defined in `js/storage/index.js`.

### Local (default)

`CONFIG.storage.backend = "local"`: colors live in the visitor's browser
(`localStorage`). Each visitor sees only their own changes. Tabs of the same
browser stay in sync.

### Supabase (shared between visitors)

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. In `js/config.js`, set `backend: "supabase"` and fill in `url` and `anonKey`
   (Project Settings → API). The anon key is public by design; access is limited
   by the row-level security policies in the schema.
4. Redeploy.

The adapter calls the REST API with `fetch` (no SDK) and polls for other
visitors' changes every `pollMs` milliseconds. Switching to Supabase Realtime is a
possible next step.

Note: all game logic runs in the browser, so a determined visitor can write any
color to any tile directly through the API. The schema only restricts tile
indexes and color values.
