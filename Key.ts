import { Solid } from "./Solid"

// Single-line legends on a 3 x 5 grid. Each pair of digits is a point.
const glyphs: Record<string,string> = {
  A:"0003142320 0222", B:"00041423221202 12212000", C:"240403010020",
  D:"00041423211000", E:"24040020 0212", F:"000424 0212",
  G:"2404030100202212", H:"0400 2202 2420", I:"0424 1410 0020",
  J:"2421100001", K:"0004 240220", L:"040020", M:"0004122420",
  N:"00042024", O:"01102123140301", P:"00041423221202",
  Q:"01102123140301 1120", R:"00041423221202 1220", S:"2404030222212000",
  T:"0424 1410", U:"0401102124", V:"041024", W:"0400122024",
  X:"0420 0024", Y:"041224 1210", Z:"04240020",
  "<":"240220", ">":"042200", "^":"021422 1410", "/":"0024",
  ".":"1011", ",":"1100", "'":"1413", "-":"0222", "=":"0323 0121",
  "+":"0222 1410", "#":"0020240400", "_":"0121", "!":"1412 1011",
}
const legends = {
  left: "< Q W E R T # A S D F G ^ Z X C V B - _ >",
  right: "< P O I U Y ' - L K J H ! / . , M N + _ =",
}

export function keyModel(hand: "left" | "right", index: number) {
  const m = new Solid()
  const accent = index === 19
  const shell = accent ? "ffbe24" : "303743"
  const ink = accent ? "252938" : "ecefe9"
  // Choc-style switch, underside socket, stem and retention pins.
  m.box("202329",0,4.8,-3.4,13.2,4.2,1.8,.8)
  m.box("242a31",0,0,-2.1,4.7,4.7,2.2,2.3)
  for(const [x,y] of [[0,5.95],[5,3.75]]) m.box("d3a55b",x,y,-2.2,1,1,2.3)
  m.box("282a32",0,0,0,13.8,13.8,2.6,.65)
  m.box("939daa",0,0,2.6,14.8,14.8,.8,.65)
  m.loft("b9c6d0",0,0,[[3.4,13,13,.7],[5.1,11.8,11.8,.7]])
  m.box("da473a",0,0,5.1,5.4,5.4,1.9,.4)
  m.box("da473a",0,0,7,4,1.3,1)
  m.box("da473a",0,0,7,1.3,4,1)
  m.box(shell,0,0,6.9,6.4,6.4,1.1,1)
  m.loft(shell,0,0,[
    [7.95,17.3,16.8,1.6],[8.3,17.6,17.1,1.7],[10.7,16.1,15.6,2],
    [11.05,15.6,15.1,2],[11.18,14.9,14.4,2],[10.93,10.5,10,2],
  ])
  const mark = legends[hand].split(" ")[index]
  for(const line of glyphs[mark].split(" ")) {
    for(let i=2;i<line.length;i+=2) {
      const x=+line[i-2], y=+line[i-1]
      m.stroke(ink,(x-1)*1.35,(y-2)*.95,10.94,(+line[i]-x)*1.35,(+line[i+1]-y)*.95,.42)
    }
  }
  return m.model()
}
