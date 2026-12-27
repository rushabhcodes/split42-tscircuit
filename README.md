# Split 42

A wireless, column-staggered split keyboard designed in tscircuit. Each half has 18 finger keys and three angled thumb positions on a four-row, six-column matrix. The finger keys use 19.05 mm pitch.

Open [left.board.tsx](left.board.tsx) or [right.board.tsx](right.board.tsx) in a tscircuit editor. The boards contain placement and electrical connections only. Copper routing is disabled. The design is not ready for fabrication.

## Design

- [Half.tsx](Half.tsx) mirrors the board perimeter and five M2 clearance holes.
- [Matrix.tsx](Matrix.tsx) defines the stagger, thumb fan, Choc v2 socket pattern and bottom-side SOD-323 diodes. Each column runs through a switch to a diode anode. The cathode connects to the row.
- [Electronics.tsx](Electronics.tsx) places a nice!nano v2 on each half with USB facing the top edge. Columns run from the outer edge inward on both halves. The thumb row uses columns 3 through 5.

| Header | Purpose | Pins from left to right, viewed from above |
| --- | --- | --- |
| J1 left | OLED | SDA, SCL, 3.3 V, GND |
| J1 right | TPS43 trackpad | SDA, SCL, 3.3 V, GND, RDY |
| J2 | Battery leads | Cell positive, GND |
| J3 | External power switch | Cell positive, controller RAW |

Opening the external switch isolates the cell from the charger. Verify socket dimensions, module orientation, antenna clearance and battery polarity before building hardware.

## Test

Use Node.js 24 and npm.

```sh
npm ci
npm test
```

The test renders both boards in memory with tscircuit, checks the matrix and header connections, and verifies that no copper traces or vias were created.
