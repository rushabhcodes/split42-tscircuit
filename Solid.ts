// Small in-memory mesh builder for tscircuit cadModel. All coordinates are
// millimetres in the footprint's frame, with +Z above the top copper.
type Point = [number, number, number]
type Profile = [z: number, width: number, depth: number, radius: number]

function base64(bytes: Uint8Array) {
  // Also works in tscircuit's evaluator without Buffer or browser globals.
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
  let out = ""
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | (bytes[i + 2] || 0)
    out += alphabet[n >> 18] + alphabet[(n >> 12) & 63]
      + (i+1 < bytes.length ? alphabet[(n >> 6) & 63] : "=")
      + (i+2 < bytes.length ? alphabet[n & 63] : "=")
  }
  return out
}

export class Solid {
  private xyz: number[] = []
  private groups = new Map<string, number[]>()

  // Connect successive rounded rectangular sections, including inward
  // sections for a dished top. One material per solid.
  loft(color: string, x: number, y: number, profiles: Profile[], angle = 0) {
    const indices = this.groups.get(color) ?? []
    this.groups.set(color, indices)
    const steps = profiles[0][3] ? 4 : 1
    const count = 4 * steps
    const start = this.xyz.length / 3
    for (const [z,w,d,r] of profiles) {
      for (let c = 0; c < 4; c++) {
        for (let i = 0; i < steps; i++) {
          const a = (c + i / Math.max(1, steps-1)) * Math.PI / 2
          const u = (c === 0 || c === 3 ? 1 : -1) * (w/2-r) + r*Math.cos(a)
          const v = (c < 2 ? 1 : -1) * (d/2-r) + r*Math.sin(a)
          this.xyz.push(x + u*Math.cos(angle) - v*Math.sin(angle),
                        y + v*Math.cos(angle) + u*Math.sin(angle), z)
        }
      }
    }
    const end = this.xyz.length/3 - count
    for (let k=start; k<end; k+=count) {
      for (let i=0; i<count; i++) {
        const a=k+i, b=k+(i+1)%count
        indices.push(a,b,b+count, a,b+count,a+count)
      }
    }
    for (let i=1; i<count-1; i++) {
      indices.push(start,start+i+1,start+i, end,end+i,end+i+1)
    }
  }

  box(color: string, x: number, y: number, z: number, w: number, d: number, h: number, r=0) {
    this.loft(color,x,y,[[z,w,d,r],[z+h,w,d,r]])
  }

  stroke(color: string, x: number, y: number, z: number, dx: number, dy: number, thickness: number) {
    const w = Math.hypot(dx,dy) + thickness*.45
    this.loft(color,x+dx/2,y+dy/2,[[z,w,thickness,0],[z+.055,w,thickness,0]],Math.atan2(dy,dx))
  }

  // Horizontal trapezoid for a plate strip, ordered counter-clockwise.
  prism(color: string, outline: [number,number][], z: number, height: number) {
    const indices = this.groups.get(color) ?? []
    this.groups.set(color,indices)
    const base=this.xyz.length/3
    for (const level of [z,z+height]) {
      for (const [x,y] of outline) this.xyz.push(x,y,level)
    }
    const n=outline.length
    for (let i=1;i<n-1;i++) {
      indices.push(base,base+i+1,base+i,base+n,base+n+i,base+n+i+1)
    }
    for(let i=0;i<n;i++) {
      const a=base+i,b=base+(i+1)%n
      indices.push(a,b,b+n,a,b+n,a+n)
    }
  }

  // One embedded GLB per footprint. No filesystem or model CDN required.
  model() {
    const coords = new Float32Array(this.xyz)
    const min = [Infinity,Infinity,Infinity], max = [-Infinity,-Infinity,-Infinity]
    coords.forEach((n,i) => {
      min[i%3]=Math.min(min[i%3],n)
      max[i%3]=Math.max(max[i%3],n)
    })
    if (coords.length/3 > 65535) throw new Error("Model exceeds 16-bit index range")
    const groups = Array.from(this.groups)
    const faces = new Uint16Array(groups.flatMap(([,indices]) => indices))
    const byteLength = coords.byteLength + faces.byteLength
    let offset=0
    const indexAccessors = groups.map(([,indices]) => {
      const byteOffset=offset
      offset += indices.length*2
      return {bufferView:1,byteOffset,componentType:5123,count:indices.length,type:"SCALAR"}
    })
    const document = {
      asset:{version:"2.0"},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],
      meshes:[{primitives:groups.map((_,i)=>({attributes:{POSITION:0},indices:i+1,material:i}))}],
      materials:groups.map(([hex])=>({
        pbrMetallicRoughness:{
          baseColorFactor:[...[0,2,4].map(i=>Math.pow(parseInt(hex.slice(i,i+2),16)/255,2.2)),1],
          metallicFactor:0.05,roughnessFactor:0.67,
        },
      })),
      buffers:[{byteLength}],
      bufferViews:[
        {buffer:0,byteLength:coords.byteLength,target:34962},
        {buffer:0,byteOffset:coords.byteLength,byteLength:faces.byteLength,target:34963},
      ],
      accessors:[{bufferView:0,componentType:5126,count:coords.length/3,type:"VEC3",min,max},...indexAccessors],
    }
    const json=JSON.stringify(document)
    const header=json.padEnd(Math.ceil(json.length/4)*4)
    const binarySize=Math.ceil(byteLength/4)*4
    const bytes=new Uint8Array(28+header.length+binarySize)
    new Uint32Array(bytes.buffer,0,5).set([0x46546c67,2,bytes.length,header.length,0x4e4f534a])
    for (let i=0;i<header.length;i++) bytes[20+i]=header.charCodeAt(i)
    new Uint32Array(bytes.buffer,20+header.length,2).set([binarySize,0x004e4942])
    bytes.set(new Uint8Array(coords.buffer),28+header.length)
    bytes.set(new Uint8Array(faces.buffer),28+header.length+coords.byteLength)
    return {
      glbUrl:"data:model/gltf-binary;base64,"+base64(bytes),
      modelUnitToMmScale:1, modelBoardNormalDirection:"z+" as const,
      modelOriginPosition:{x:0,y:0,z:0},
    }
  }
}
