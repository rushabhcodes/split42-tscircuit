# Split 58

A wireless, column-staggered split keyboard designed in tscircuit. Each half has a 4 × 6 finger grid including a number row, one inner key and four thumb keys. The two halves have 58 switches in total. The finger keys use 19.05 mm pitch.

Open [left.board.tsx](left.board.tsx) or [right.board.tsx](right.board.tsx) in a tscircuit editor. The boards contain placement and electrical connections only. Copper routing is disabled. The design is not ready for fabrication.

## Design

- [Half.tsx](Half.tsx) mirrors the board perimeter and five M2 clearance holes.
- [Matrix.tsx](Matrix.tsx) defines the stagger, thumb fan, Choc v2 socket pattern and bottom-side SOD-323 diodes. Each column runs through a switch to a diode anode. The cathode connects to the row.
- [Electronics.tsx](Electronics.tsx) places a nice!nano v2 on each half with USB facing the top edge. Columns run from the outer edge inward on both halves. The fifth row shares the existing six column signals.

### Matrix per half

| Switches | Position | Matrix | nice!nano v2 row pin |
| --- | --- | --- | --- |
| SW1–6 | Number row | ROW0, COL0–5 | D4 |
| SW7–12 | Top letters | ROW1, COL0–5 | D5 |
| SW13–18 | Home row | ROW2, COL0–5 | D6 |
| SW19–24 | Bottom letters | ROW3, COL0–5 | D7 |
| SW25 | Inner bracket key | ROW4, COL1 | D8 |
| SW26–29 | Thumb fan | ROW4, COL2–5 | D8 |

ROW4/COL0 is unused. Firmware needs a 5 × 6 scan matrix per side and a matching keymap. Keycap legends are illustrative. Firmware is not included.

### Connectors

| Header | Purpose | Pins from left to right, viewed from above |
| --- | --- | --- |
| J1 left | OLED | SDA, SCL, 3.3 V, GND |
| J1 right | TPS43 trackpad | SDA, SCL, 3.3 V, GND, RDY |
| J2 | Battery leads | Cell positive, GND |
| J3 | External power switch | Cell positive, controller RAW |

The left OLED stands vertically over the nice!nano, with J1 at the thumb end. The model assumes a 9.5 mm socket height. The USB-C connector remains exposed. Check the real socket height, pin order and support before assembly.

Opening the external switch isolates the cell from the charger. Verify socket dimensions, module orientation, antenna clearance and battery polarity before building hardware.

## Test

Use Node.js 24 and npm.

```sh
npm ci
npm test
```

The test renders both boards in memory with tscircuit, checks the matrix and header connections, and verifies that no copper traces or vias were created.

## Assembled 3D view

Run `tsci dev`, select either board file and open **3D**. The models are authored in TypeScript and passed to tscircuit as embedded GLB data via each component's `cadModel`. There are no model downloads or external CAD applications required.

- `Key.ts` models the socket, switch housing, stem, low-profile cap and illustrative legend as one assembly per key. The yellow thumb key marks the same position on each half.
- `Modules.ts` models the nice!nano v2, terminals, left OLED and right 43 × 40 mm touch surface. Display graphics are static.
- `Solid.ts` builds the geometry in footprint-local millimetres. The switch and cap rotate together with their PCB footprint.
- `Frame.ts` shares the PCB perimeter, switch coordinates and five mounting points with the 3D plate stack. The FR4 switch plate, smoked acrylic-style base, brass standoffs and rubber feet draw on the [Lily58 Pro kit](https://keebd.com/products/lily58-pro-keyboard-kit). The geometry is specific to this 58-key layout.

These visual models approximate part dimensions. The overhanging display and touchpad need mechanical support. The plate stack is for visualization only. The scene omits batteries, wiring and an outer enclosure. Verify clearances against real hardware before making a prototype.
