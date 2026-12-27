import { pitch, positions, type Hand } from "./Matrix"
import type { Solid } from "./Solid"

type XY = [number,number]

export function frameLayout(hand: Hand) {
  const direction=hand==="left" ? 1 : -1
  const mirror=([x,y]: number[]) => ({x:x*direction,y})
  const outline=[
    [-75,31+pitch],[-71,35+pitch],[-39,35+pitch],[-12,44+pitch],[64,44+pitch],[68,40+pitch],
    [68,-42],[55,-56],[36,-56],[13,-46],[-26,-44],[-33,-28],[-71,-28],[-75,-24],
  ].map(mirror)
  const mounts=[[-53.475,14+pitch],[-53.475,-5],[22.725,19+pitch],[22.725,0],[62,-29]].map(mirror)
  return {outline,mounts}
}

// Slice non-intersecting contours at each vertex height. Even/odd pairs
// retain material between the exterior and the switch and mounting holes.
function plate(m: Solid, contours: XY[][], color: string, z: number, h: number) {
  const levels=Array.from(new Set(contours.flat().map(p=>p[1]))).sort((a,b)=>a-b)
  const edges=contours.flatMap(loop=>loop.map((a,i)=>[a,loop[(i+1)%loop.length]]))
  for(let i=1;i<levels.length;i++) {
    const lo=levels[i-1], hi=levels[i], mid=(lo+hi)/2
    if (hi-lo<1e-6) continue
    const lines=edges.filter(([a,b])=>(a[1]<mid)!==(b[1]<mid))
      .map(([[x,y],[u,v]])=>(t:number)=>x+(u-x)*(t-y)/(v-y))
      .sort((a,b)=>a(mid)-b(mid))
    for(let j=0;j<lines.length;j+=2) {
      const left=lines[j], right=lines[j+1]
      const shape: XY[]=[[left(lo),lo],[right(lo),lo],[right(hi),hi],[left(hi),hi]]
      m.prism(color,shape.filter(([x,y],i)=>{
        const p=shape[(i+1)%4]
        return Math.hypot(x-p[0],y-p[1])>1e-6
      }),z,h)
    }
  }
}

// Use U1 as a stable frame datum, keeping mechanical parts out of the netlist.
export function addFrame(m: Solid, hand: Hand) {
  const sign=hand==="left"?1:-1
  const {outline,mounts}=frameLayout(hand)
  const local=(x:number,y:number): XY=>[x-sign*54,y-25-pitch]
  const perimeter=outline.map(p=>local(p.x,p.y))
  const holes=mounts.map(p=>Array.from({length:12},(_,i)=>{
    const angle=i*Math.PI/6
    return local(p.x+1.15*Math.cos(angle),p.y+1.15*Math.sin(angle))
  }))
  const windows=positions(hand).map(({x,y,tilt})=>{
    const a=tilt*Math.PI/180
    return [[-7,-7],[7,-7],[7,7],[-7,7]].map(([u,v])=>
      local(x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)))
  })
  const bay=[[42,-20],[65,-20],[65,40],[42,40]].map(([x,y])=>local(sign*x,y+pitch))
  plate(m,[perimeter,...holes,...windows,bay],"252e3a",1.2,1.4)
  plate(m,[perimeter,...holes],"566775",-5.8,2)
  for(const p of mounts) {
    const [x,y]=local(p.x,p.y)
    m.box("bc8e44",x,y,-3.8,3.6,3.6,2.2,1.75)
    m.box("bc8e44",x,y,0,3.6,3.6,1.2,1.75)
    m.box("ebbd65",x,y,2.6,3.85,3.85,.55,1.9)
    m.box("4a3926",x,y,3.15,1.65,1.65,.04,.45)
  }
  for(const [x,y] of [[-67,28+pitch],[-67,-21],[57,35+pitch],[49,-45]]) {
    m.box("252930",...local(x*sign,y),-7.2,7,7,1.4,3.45)
  }
}
