import { frameLayout } from "./Frame"
import React from "react"
import { Matrix, type Hand } from "./Matrix"
import { Electronics } from "./Electronics"

export function Half({ hand }: { hand: Hand }) {
  const { outline, mounts } = frameLayout(hand)
  return (
    <board outline={outline} routingDisabled>
      <Matrix hand={hand} />
      <Electronics hand={hand} />
      {mounts.map(({x,y}, i) => <hole key={i} pcbX={x} pcbY={y} diameter={2.3} />)}
    </board>
  )
}
