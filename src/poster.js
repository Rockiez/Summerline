import {random, PI} from './geometry.js'

// Travel poster on the utility pole. Printed on an arc, 54 x 80 cm.
export function poster(){
  const sheet=document.createElement('canvas')
  sheet.width=360;sheet.height=540
  const g=sheet.getContext('2d'),rand=random(2292)
  function gradient(y,h,from,to){
    const shade=g.createLinearGradient(0,y,0,y+h)
    shade.addColorStop(0,from);shade.addColorStop(1,to)
    g.fillStyle=shade;g.fillRect(0,y,360,h)
  }
  function dab(x,y,w,h,a,color){
    g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,a,0,2*PI);g.fill()
  }
  const paint=(ink,d)=>{g.fillStyle=ink;g.fill(new Path2D(d))}
  gradient(0,182,'#86a8ca','#c7c6bc')
  for(let i=0;i<35;i++)dab(rand()*360,40+rand()*43,6+rand()*19,rand()*2,0,'#ecdcb91f')
  paint('#8c9cb4','M0 130L42 98L79 87L124 100L156 88L185 82L214 48L234 54L261 89L297 84L358 129V189H0Z')
  paint('#aabac644','M182 103L215 47L229 55L236 67L218 58L224 82L211 67Z')
  paint('#565e7e','M0 96L32 104L65 91L103 99L116 95L131 103L165 97L201 85L218 93L249 94L277 115L320 99L360 114V187H0Z')
  paint('#66784e','M0 114L58 104L140 116L180 110L257 131L256 186H0Z')
  for(let i=0;i<66;i++)dab(rand()*200,121+rand()*42,rand()*42,rand()*4,-.094,i%2?'#3d563432':'#c4bd722a')
  paint('#414c3a','M101 177L124 165L178 141L207 128L248 117L303 126L360 125V213L153 200Z')
  gradient(175,365,'#75a6a4','#264169')
  for(let i=0;i<365;i++)dab(rand()*360,179+rand()*361,rand()*53,rand()*4,rand()*.1-.05,i%3?'#153d4f40':'#9cb5992b')
  paint('#2c3033','M156 224L173 207L181 177L202 169L254 161L279 142L360 117V287L308 264L245 247L203 240Z')
  paint('#31393980','M158 235L221 239L344 255L360 243V334L278 301L272 296L208 299L223 291L174 274Z')
  paint('#313333','M60 556L96 420L103 344L95 285L109 241L118 236L113 275L122 324L119 383L89 568Z')
  for(const [x,y,w] of [[92,246,31],[144,234,43],[202,260,32],[151,305,42],[232,342,54],[46,358,77],[159,395,61],[218,425,56],[71,447,66],[190,488,61],[71,515,84]]){
    const at=y<370?110:90
    paint('#303538','M'+at+' '+(y+54)+' Q'+(x-37)+' '+(y+14)+' '+x+' '+y+' Q'+(x-18)+' '+(y+14)+' '+at+' '+(y+67)+'Z')
    for(let j=0;j<33;j++){
      const u=(rand()-.5)*w*1.7,v=rand()*19+Math.abs(u)*.24
      dab(x+u,y+v,w*(.12+.26*rand()),3+8*rand(),.017*u,j<17?'#233637':j<29?'#374e3d':'#5a684b')
    }
  }
  gradient(272,268,'#0f193500','#0913336b')
  g.fillStyle='#ece4df61';g.fillRect(116,9,30,9)
  return sheet
}
