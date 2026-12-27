import { addFrame } from "./Frame"
import type { Hand } from "./Matrix"
import { Solid } from "./Solid"

const gold = "e3ae47"
const silver = "becbd0"
const plastic = "20242c"
const glass = "0a1322"
const cyan = "62e6ee"

function pins(m: Solid, count: number, x: number, y: number, height: number) {
  m.box(plastic,x,y,0,count*2.54,2.5,height,.26)
  for (let i=0;i<count;i++) {
    m.box(gold,x+(i-(count-1)/2)*2.54,y,-2.1,.62,.62,height+3.8)
  }
}

export function terminal() {
  const m = new Solid()
  pins(m,2,0,0,2.5)
  return m.model()
}

export function nano(hand: Hand) {
  const m = new Solid()
  addFrame(m,hand)
  // Component side up. The USB receptacle projects over the north edge.
  m.box("232e39",0,0,3.5,18,35,1.45,1.1)
  for (const x of [-7.62,7.62]) {
    m.box(plastic,x,0,0,2.5,30.48,3.5,.24)
    for(let i=0;i<12;i++){
      const y=(5.5-i)*2.54
      m.box(gold,x,y,4.95,1.78,1.78,.15,.86)
      m.box(silver,x,y,-2,.66,.66,7.45)
    }
  }
  m.box(silver,0,15.55,4.95,9.15,7.5,3.25,1.08)
  m.box(glass,0,19.31,5.35,7.95,.1,2.42)
  m.box("708196",0,19.39,6.35,6.5,.1,.44)
  m.box("22252c",0,-2,4.95,10.4,12.7,1.35,.65)
  m.box("8c98a3",0,-2,6.3,9.4,11.6,.17,.42)
  m.box("384350",0,-2,6.47,6.6,6.6,.4,.25)
  m.box(silver,-2.45,.45,6.87,.64,.64,.06,.31)
  m.box(plastic,0,7.4,4.95,4.7,4.7,.8,.16)
  for (const x of [-4.4,4.4]) {
    for(let row=0;row<4;row++) {
      m.box(row===2 ? "d2b884" : silver,x,5.1+1.65*row,4.95,1.55,.8,.55)
    }
  }
  for(let i=0;i<5;i++) {
    const x=-5+i*2.5
    m.box(gold,x,-12.7,4.96,.36,4.2,.08)
    if(i<4) m.box(gold,x+1.25,-12.7+(i%2?2:-2),4.96,2.5,.36,.08)
  }
  return m.model()
}

export function oled() {
  const m = new Solid()
  pins(m,4,0,0,6)
  // Shift the display toward the split to clear the adjacent keycaps.
  const x = 4.5
  m.box("17465a",x,-5.8,6,31.8,14.2,1.3,1.1)
  m.box(plastic,x,-6.8,7.3,30.2,10.5,1.2,.8)
  m.box(glass,x,-6.8,8.5,27.4,8.2,.18,.64)
  // A static layer number with link bars and a battery gauge.
  for(const y of [-4.7,-6.8,-8.9]) m.box(cyan,x-10,y,8.69,2.85,.48,.06)
  m.box(cyan,x-8.8,-5.75,8.69,.44,2.1,.06)
  m.box(cyan,x-11.2,-7.85,8.69,.44,2.1,.06)
  m.box(cyan,x-6.7,-6.8,8.69,.48,4.5,.06)
  for(let i=0;i<4;i++) m.box(cyan,x-2+i*1.22,-8.5+i*.5,8.69,.83,1+i,.06)
  m.box(cyan,x+8.8,-6.8,8.69,5.5,3.05,.06)
  m.box(glass,x+8.8,-6.8,8.75,4.85,2.4,.06)
  m.box(cyan,x+8.2,-6.8,8.81,3.1,1.72,.06)
  m.box(cyan,x+11.8,-6.8,8.69,.55,1.35,.06)
  return m.model()
}

export function touchpad() {
  const m = new Solid()
  // J1 is at (-54, 23.05). Offset the 43 x 40 mm surface toward the split,
  // leaving the radio and the thumb cluster visible.
  pins(m,5,0,0,5.5)
  m.box("485564",-9,-5.5,5.5,32,14,1.8,1.4)
  const x=-28, y=-5
  m.loft("374153",x,y,[[7.3,42,39,3],[8.1,43,40,3.5],[9,43,40,3.5],[9.5,42.35,39.35,3.3]])
  m.box("192431",x,y,9.5,41.7,38.7,.2,3.05)
  // Subtle contour lines on the touch surface.
  for(let i=0;i<7;i++) {
    const curve = (t:number) => 5+i*1.55+3*Math.sin(t*.14+i*.24)
    for(let t=-18;t<18;t+=2) {
      m.stroke("41566a",x+t,y+curve(t),9.7,2,curve(t+2)-curve(t),.17)
    }
  }
  m.box(gold,x,y-15.5,9.7,8,.52,.06,.25)
  return m.model()
}
