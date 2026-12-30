# Hidden Hot Dog Truck behind Fugu

Head to **Fugu Asian Fusion** (`411 W. Gilman St.`, just off State Street).
Within **50 m**, a looping street-vendor jingle drifts out from behind the
restaurant. Follow the directional audio into the rear alley
(`x = 526.74, z = 301.53`) to discover the hidden **Hot Dog Truck**.

## Controls & behavior

- **Hidden vehicle**: Not listed in the travel mode bar or `1`–`5` / `B` keys.
  Walk within 4 m of the parked truck and press **Enter** (or click
  *Drive Hot Dog Truck*) to board.
- **Third-person & first-person camera**: Starts in third-person chase view;
  press **C** to toggle between third-person driving and first-person cab view
  (animated steering wheel, gauges, and red hood).
- **Horn**: Press **Space** while driving to sound the novelty vocal horn.
- **One per server**: Both the public world server (`server/go/world.go`) and
  client (`src/hotdog-vehicle.js`) enforce a single shared Hot Dog Truck per
  server—if another player is driving it, no duplicate truck can be spawned,
  and when they exit or disconnect it stays parked where they left it.
- **50 m spatial music**: Synthesized procedurally via Web Audio API
  (`src/hotdog-audio.js`), audible up to 50 m away with heading-aware stereo
  panning and indoor muffling.

Run `node tests/hotdog-cart.mjs` (and `go test ./...` in `server/go` if Go is
installed) to verify placement, vehicle physics, 3rd/1st-person camera toggle,
50 m audio rolloff/panning, horn synthesis, and single-server sync.
