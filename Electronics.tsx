import { nano, oled, terminal, touchpad } from "./Modules"
import React from "react"
import { pitch, type Hand } from "./Matrix"

// A row of through-hole pads per strip. Number from the USB end on U1.
function header(signals: string[], strips = 1) {
  const count = signals.length / strips
  const connections: Record<string, string> = {}
  const pads = signals.map((signal, index) => {
    const pin = `pin${index + 1}`
    if (signal) connections[pin] = "net." + signal
    const offset = 2.54 * (index % count - (count - 1) / 2)
    return <platedhole key={pin} shape="circle" portHints={[pin]}
      pcbX={strips === 1 ? offset : index < count ? -7.62 : 7.62}
      pcbY={strips === 1 ? 0 : -offset} holeDiameter={1} outerDiameter={1.75} />
  })
  return { connections, footprint: <footprint>{pads}</footprint> }
}

export function Electronics({ hand }: { hand: Hand }) {
  const trackpad = hand === "right"
  const x = trackpad ? -54 : 54
  const bus = ["SDA", "SCL", "VCC", "GND"]
  if (trackpad) bus.push("RDY")
  const controller = [
    trackpad ? "RDY" : "", "", "GND", "GND", "SDA", "SCL",
    "ROW0", "ROW1", "ROW2", "ROW3", "ROW4", "",
    "RAW", "GND", "", "VCC", "COL0", "COL1",
    "COL2", "COL3", "COL4", "COL5", "", "",
  ]
  return <>
    <chip name="U1" cadModel={nano(hand)} pcbX={x} pcbY={25 + pitch} {...header(controller, 2)} />
    <chip name="J1" cadModel={trackpad ? touchpad() : oled()} pcbX={x} pcbY={4 + pitch} {...header(bus)} />
    <chip name="J2" cadModel={terminal()} pcbX={x} pcbY={-5 + pitch} {...header(["CELL", "GND"])} />
    <chip name="J3" cadModel={terminal()} pcbX={x} pcbY={-14 + pitch} {...header(["CELL", "RAW"])} />
    {[
      [42, "USB"], [26, "nice!nano v2"], [20, hand.toUpperCase()],
      [7, trackpad ? "DA CL V G RD" : "DA CL V G"],
      [0, trackpad ? "TPS43" : "OLED"], [-8, "BAT +  -"], [-17, "POWER SW"],
    ].map(([y, text]) =>
      <silkscreentext key={text} text={String(text)} pcbX={x} pcbY={Number(y) + pitch} fontSize={1} />
    )}
  </>
}
