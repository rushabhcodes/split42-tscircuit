import React from "react"
import assert from "node:assert/strict"
import { Circuit } from "@tscircuit/core"
import { positions, type Hand } from "./Matrix"

// Project the rotated keycap outlines onto both pairs of local axes.
function checkSpacing(hand: Hand) {
  const keys = positions(hand)
  assert.equal(keys.length, 29)
  assert.equal(new Set(keys.map(k => [k.row, k.col].join(","))).size, 29)
  function axes(degrees: number) {
    const a = degrees * Math.PI / 180
    return [[Math.cos(a), Math.sin(a)], [-Math.sin(a), Math.cos(a)]]
  }
  for (const [i, key] of keys.entries()) {
    for (const other of keys.slice(i+1)) {
      const separated = [...axes(key.tilt), ...axes(other.tilt)].some(([u,v]) => {
        const radius = (tilt: number) => axes(tilt).reduce((sum,[x,y],j) =>
          sum + Math.abs(u*x + v*y) * [8.8,8.55][j], 0)
        return Math.abs((key.x-other.x)*u + (key.y-other.y)*v) >
          radius(key.tilt) + radius(other.tilt)
      })
      assert(separated, "Overlapping cap at " + key.x + "," + key.y)
    }
  }
}

import Left from "./left.board"
import Right from "./right.board"

for (const [hand, Board] of Object.entries({ left: Left, right: Right })) {
  checkSpacing(hand as Hand)
  const circuit = new Circuit()
  circuit.schematicDisabled = true
  circuit.add(<Board />)
  await circuit.renderUntilSettled()
  const data = circuit.getCircuitJson()
  assert.deepEqual(data.filter(e => e.type.endsWith("_error")).map(e => e.message), [])
  assert.equal(data.filter(e => e.type === "pcb_board").length, 1)
  assert.equal(data.filter(e => e.type === "pcb_trace" || e.type === "pcb_via").length, 0)
  assert.equal(data.filter(e => e.type === "pcb_hole").length, 121)
  const models = data.filter(e => e.type === "cad_component" && e.model_glb_url)
  assert.equal(models.length, 33)
  for (const model of models) {
    if (model.type !== "cad_component") continue
    const bytes = Buffer.from(model.model_glb_url!.split(",")[1], "base64")
    assert.equal(bytes.toString("ascii", 0, 4), "glTF")
    assert.equal(bytes.readUInt32LE(8), bytes.length)
    const gltf = JSON.parse(bytes.toString("utf8", 20, 20 + bytes.readUInt32LE(12)))
    assert(gltf.meshes[0].primitives.length >= 2)
    const pcb = data.find(e => e.type === "pcb_component" && e.pcb_component_id === model.pcb_component_id)
    if (pcb?.type !== "pcb_component") throw new Error("Missing model footprint")
    assert.equal(model.position.x, pcb.footprint_origin?.x)
    assert.equal(model.position.y, pcb.footprint_origin?.y)
    const part = data.find(e => e.type === "source_component" && e.source_component_id === model.source_component_id)
    if (part?.type === "source_component" && part.name === "J1") {
      const { min, max } = gltf.accessors[0]
      const innerKey = positions(hand as Hand)[24]
      assert(model.position.y + min[1] > innerKey.y + 8.55)
      if (hand === "left") {
        const controller = data.find(e => e.type === "source_component" && e.name === "U1")
        if (controller?.type !== "source_component") throw new Error("Missing controller")
        const nano = models.find(e => e.type === "cad_component" && e.source_component_id === controller.source_component_id)
        if (nano?.type !== "cad_component") throw new Error("Missing controller model")
        assert.equal(model.position.x, nano.position.x)
        assert(max[1] - min[1] > 2 * (max[0] - min[0]), "OLED should be portrait")
        assert(model.position.y + max[1] < nano.position.y + 15.55 - 7.5/2, "Keep USB clear")
      }
    }
  }
  const links = new Set(data.filter(e => e.type === "source_trace").map(e => e.display_name))
  function expect(part: string, pin: string, signal: string) {
    const link = `.${part} > .${pin} to net.${signal}`
    assert(links.delete(link), link)
  }
  for (let n = 1; n <= 29; n++) {
    expect("SW" + n, "pin1", "COL" + (n <= 24 ? (n - 1) % 6 : n - 24))
    expect("SW" + n, "pin2", "KEY_" + n)
    expect("D" + n, "anode", "KEY_" + n)
    expect("D" + n, "cathode", "ROW" + Math.floor((n - 1) / 6))
  }
  for (let i = 0; i < 5; i++) expect("U1", "pin" + (7 + i), "ROW" + i)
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
  console.log(hand, "passed placement and net checks, 29 keys, zero copper traces or vias")
}
