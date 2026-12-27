import React from "react"
import assert from "node:assert/strict"
import { Circuit } from "@tscircuit/core"
import Left from "./left.board"
import Right from "./right.board"

for (const [hand, Board] of Object.entries({ left: Left, right: Right })) {
  const circuit = new Circuit()
  circuit.schematicDisabled = true
  circuit.add(<Board />)
  await circuit.renderUntilSettled()
  const data = circuit.getCircuitJson()
  assert.deepEqual(data.filter(e => e.type.endsWith("_error")).map(e => e.message), [])
  assert.equal(data.filter(e => e.type === "pcb_board").length, 1)
  assert.equal(data.filter(e => e.type === "pcb_trace" || e.type === "pcb_via").length, 0)
  assert.equal(data.filter(e => e.type === "pcb_hole").length, 89)
  const links = new Set(data.filter(e => e.type === "source_trace").map(e => e.display_name))
  function expect(part: string, pin: string, signal: string) {
    const link = `.${part} > .${pin} to net.${signal}`
    assert(links.delete(link), link)
  }
  for (let n = 1; n <= 21; n++) {
    expect("SW" + n, "pin1", "COL" + (n <= 18 ? (n - 1) % 6 : n - 16))
    expect("SW" + n, "pin2", "KEY_" + n)
    expect("D" + n, "anode", "KEY_" + n)
    expect("D" + n, "cathode", "ROW" + Math.floor((n - 1) / 6))
  }
  for (let i = 0; i < 4; i++) expect("U1", "pin" + (7 + i), "ROW" + i)
  for (let i = 0; i < 6; i++) expect("U1", "pin" + (17 + i), "COL" + i)
  const bus = ["SDA", "SCL", "VCC", "GND"]
  if (hand === "right") bus.push("RDY")
  bus.forEach((net, i) => expect("J1", "pin" + (i + 1), net))
  const pins = {3:"GND", 4:"GND", 5:"SDA", 6:"SCL", 13:"RAW", 14:"GND", 16:"VCC"}
  for (const [pin, net] of Object.entries(pins)) expect("U1", "pin" + pin, net)
  if (hand === "right") expect("U1", "pin1", "RDY")
  expect("J2", "pin1", "CELL")
  expect("J2", "pin2", "GND")
  expect("J3", "pin1", "CELL")
  expect("J3", "pin2", "RAW")
  assert.equal(links.size, 0)
  console.log(hand, "passed placement and net checks, 21 keys, zero copper traces or vias")
}
