import React from "react"
import { Matrix, type Hand } from "./Matrix"
import { Electronics } from "./Electronics"

export function Half({ hand }: { hand: Hand }) {
  const direction = hand === "left" ? 1 : -1
  const outline = [
    [-75, 31], [-71, 35], [-39, 35], [-12, 44], [64, 44], [68, 40],
    [68, -42], [55, -56], [36, -56], [13, -46], [-9, -44],
    [-17, -28], [-71, -28], [-75, -24],
  ].map(([x, y]) => ({ x: x * direction, y }))
  return (
    <board outline={outline} routingDisabled>
      <Matrix hand={hand} />
      <Electronics hand={hand} />
      {[[ -53.475, 14 ], [ -53.475, -5 ], [ 22.725, 19 ], [ 22.725, 0 ], [ 62, -29 ]]
        .map(([x, y], i) => <hole key={i} pcbX={direction * x} pcbY={y} diameter={2.3} />)}
    </board>
  )
}
