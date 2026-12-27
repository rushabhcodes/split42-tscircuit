import { keyModel } from "./Key"
import React from "react"

export type Hand = "left" | "right"
export const pitch = 19.05
const heights = [23, 24, 29, 32, 30, 27]
// SW25 is the inner key below the controller. SW26–29 form the thumb fan.
const auxiliary = [
  { x: 53, y: -13.5, tilt: 0 },
  { x: 3 - pitch, y: -32, tilt: 0 },
  { x: 3, y: -32, tilt: 0 },
  { x: 24, y: -34.5, tilt: -12 },
  { x: 45, y: -41, tilt: -24 },
]

export function positions(hand: Hand) {
  const mirror = hand === "left" ? 1 : -1
  const fingers = [0, 1, 2, 3].flatMap(row =>
    heights.map((top, col) => ({
      x: col * pitch - 63, y: top + (1 - row) * pitch, tilt: 0, row, col,
    })),
  )
  return fingers.concat(auxiliary.map((p, i) => ({ ...p, row: 4, col: i + 1 })))
    .map(p => ({ ...p, x: mirror * p.x, tilt: mirror * p.tilt }))
}

// Looking through the PCB from the keycap side. The socket sits underneath.
function chocSocket() {
  return (
    <footprint>
      <silkscreenrect width={14} height={14} filled={false} strokeWidth={0.14} />
      <hole pcbX={0} pcbY={0} diameter={5} />
      <hole pcbX={-5} pcbY={-5.15} diameter={1.6} />
      <hole pcbX={0} pcbY={5.95} diameter={3} />
      <hole pcbX={5} pcbY={3.75} diameter={3} />
      <smtpad portHints={["pin1"]} shape="rect" layer="bottom"
        pcbX={-3.275} pcbY={5.95} width={2.6} height={2.6} />
      <smtpad portHints={["pin2"]} shape="rect" layer="bottom"
        pcbX={8.275} pcbY={3.75} width={2.6} height={2.6} />
    </footprint>
  )
}

export function Matrix({ hand }: { hand: Hand }) {
  return <>{positions(hand).map(({ row, col, x, y, tilt }, i) => {
    const id = i + 1
    const angle = tilt * Math.PI / 180
    const junction = `net.KEY_${id}`
    return (
      <React.Fragment key={id}>
        <chip name={`SW${id}`} pcbX={x} pcbY={y} pcbRotation={tilt}
          footprint={chocSocket()} cadModel={keyModel(hand, i)}
          connections={{ pin1: `net.COL${col}`, pin2: junction }} />
        <diode name={`D${id}`} layer="bottom" footprint="sod323"
          pcbX={x + 6 * Math.sin(angle)} pcbY={y - 6 * Math.cos(angle)}
          pcbRotation={tilt} connections={{ anode: junction, cathode: `net.ROW${row}` }} />
      </React.Fragment>
    )
  })}</>
}
