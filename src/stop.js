/** Roadside furniture in metres. All paint, lettering and fasteners are mesh details. */
export function stop({ box, tube, tri }) {
  let seed = 917
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296

  function local(x, z, yaw, vertical=v=>v, width=1, depth=1) {
    const c = Math.cos(yaw), s = Math.sin(yaw)
    const p = ([u,v,w]) => [x+c*u*width+s*w*depth, vertical(v), z-s*u*width+c*w*depth]
    const block = (at, [w,h,d], color) => box(p(at), [w*width,h,d*depth], color, yaw)
    const rod = (a,b,r,col,r2=r,n=10) => tube(p(a),p(b),r,col,r2,n)
    const face = (a,b,c,col) => tri(p(a),p(b),p(c),col)
    const quad = (a,b,c,d,col) => { face(a,b,c,col); face(a,c,d,col) }
    const paint = (x,y,z,w,h,col) => quad(
      [x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],col)
    // Join successive chamfered sections. Each ring is specified by its height,
    // half-width, half-depth, corner cut and the colour of the band below it.
    function cast(x,z,rings) {
      let last
      for (const [y,w,d,b,col] of rings) {
        const ring = [[-w+b,-d],[w-b,-d],[w,-d+b],[w,d-b],[w-b,d],[-w+b,d],[-w,d-b],[-w,-d+b]]
          .map(([u,v]) => [x+u,y,z+v])
        for(let i=0;i<8;i++) {
          const j=(i+1)%8
          if(last) quad(last[i],ring[i],ring[j],last[j],col)
          else face([x,y,z],ring[i],ring[j],col)
          if(y===rings.at(-1)[0]) face([x,y,z],ring[j],ring[i],col)
        }
        last = ring
      }
    }
    // Small enamel lettering. Merge horizontal runs to keep the face count low.
    function type(label,x,y,z,unit,ink) {
      const letters = {
        P:['1110','1001','1001','1110','1000','1000','1000'],
        O:['0110','1001','1001','1001','1001','1001','0110'],
        S:['0111','1000','1000','0110','0001','0001','1110'],
        T:['11111','00100','00100','00100','00100','00100','00100'],
        郵:['001110111','111000101','001000101','111110110','011100101','111110101','011100111','111110100','001000100','111110100'],
        便:['010000100','010111111','100000100','100111111','100100101','100111111','100100101','100111111','100010100','100001100','100010011','100100000'],
        夏:['111111111','000010000','011111110','010000010','011111110','010000010','011111110','001000000','011111100','100101000','000010000','111101111'],
        野:['111101111','100100001','111100010','100100100','111101111','011000101','111100100','011000100','111100100','000001100'],
        原:['111111111','100010000','101111110','101000010','101111110','101000010','101111110','100001000','100101010','101011001'],
      }
      const glyphs=Array.from(label,k=>letters[k])
      let left=x-(glyphs.reduce((w,g)=>w+g[0].length+2,-2))*unit/2
      for(const glyph of glyphs) {
        glyph.forEach((row,i)=>{
          for(const run of row.matchAll(/1+/g))
            paint(left+(run.index+run[0].length/2)*unit,y+((glyph.length-1)/2-i)*unit,z,unit*run[0].length,unit,ink)
        })
        left+=(glyph[0].length+2)*unit
      }
    }
    return {block,rod,face,quad,cast,paint,type}
  }

  function bench() {
    const liftSeat=v=>v+.096*Math.min(1,v/.38)-.026*Math.max(0,v-.4)
    const {block,rod,face,quad,cast}=local(-.075,-.114,-.149,liftSeat,.93,1.094)
    for(const x of [-.59,.59]) {
      cast(x,0,[
        [-.022,.104,.216,.023,'#777777'], [.037,.104,.216,.023,'#868587'],
        [.095,.096,.207,.021,'#a7a59a'], [.242,.078,.19,.019,'#cbc8b8'],
        [.335,.09,.212,.019,'#d8d4c4'], [.37,.093,.225,.021,'#ddd9c8'],
        [.38,.084,.216,.018,'#f3ecd5']
      ])
      // Uneven water stain on both sides of the stone support.
      for (const sign of [-1,1]) for (let i=0;i<9;i++) {
        const z=-.182+i*.04, u=x+sign*.105
        face([u,.022,z+(sign>0?.04:0)],[u,.022,z+(sign<0?.04:0)],[u-sign*.008,.064+random()*.063,z+.03],
          i%2?'#8c8c83':'#99988a')
      }
      block([x,.389,0],[.123,.022,.461],'#536361')
      rod([x,.31,-.157],[x,1.063,-.306],.022,'#c3cbc1',.019,8)
      rod([x,.378,-.072],[x,.585,-.225],.012,'#95a39f',.012,8)
      rod([x,1.061,-.306],[x,1.074,-.309],.021,'#e1ddc8',.019,8)
      block([x,.352,-.21],[.072,.075,.04],'#919790')
    }
    const seat=['#9aa896','#9aa596','#81a89e','#75aeac']
    const back=['#527a70','#4c766f','#527e73']
    for(let i=0;i<7;i++) {
      const horizontal=i<4
      const y=horizontal?.422:.72+(i-4)*.139
      const z=horizontal?(i-1.5)*.129:-.199-(i-4)*.029
      const depth=horizontal?.113:.041, height=horizontal?.032:.11
      block([0,y,z],[1.76,height,depth],horizontal?seat[i]:back[i-4])
      const top=y+height/2, front=z+depth/2
      block([0,top-.002,front-.001],[1.754,.004,.005],horizontal?'#c8c9ab':'#91ab91')
      for(const x of [-.59,.59]) {
        if(horizontal) {
          rod([x,top-.002,z],[x,top+.002,z],.009,'#506459',.008,8)
          rod([x,top+.002,z],[x,top+.005,z],.006,'#a5aaa0',.005,6)
        } else {
          rod([x,y,front-.003],[x,y,front+.003],.011,'#354e4c',.01,8)
          rod([x,y,front+.003],[x,y,front+.008],.007,'#a8b5ab',.006,6)
        }
      }
      // Long thin chips of paint expose pale oak along the grain.
      for(let j=0;j<24;j++) {
        const start=random()*1.64-.82
        const len=Math.min(.836-start,.012+random()**2*.236)
        const width=.0015+random()**2*.009
        const lateral=random()*.094-.047
        const col=(horizontal?['#6a9e92','#a8c5af','#d4c4a2','#799e91']:['#436561','#719387','#9c9b7d','#698e7f'])[j%4]
        const point=(u,v)=>horizontal?[start+u,top+.0007,z+lateral+v]:[start+u,y+lateral+v,front+.0007]
        if(horizontal) quad(point(0,0),point(len*.24,width),point(len,width*.3),point(len*.74,-width*.16),col)
        else quad(point(0,0),point(len*.74,-width*.16),point(len,width*.3),point(len*.24,width),col)
      }
    }
  }

  function busStop() {
    // Lengthen the post above its foot, then scale the board and all its printing together.
    const liftSign=v=>.79*v+.275*Math.min(1,Math.max(0,(v-.19)/.51))-.055*Math.max(0,v-.747)
    const {block,rod,face,quad,cast,paint,type}=local(1.864,.102,.036,liftSign,.819,1.03)
    cast(0,0,[
      [-.021,.216,.179,.048,'#817e74'], [.021,.216,.179,.048,'#959182'],
      [.073,.205,.167,.048,'#b0ac9d'], [.128,.175,.139,.04,'#d5cfbb'],
      [.14,.159,.123,.037,'#e6ddc7']
    ])
    for (const side of [-1,1]) {
      block([side*.132,.129,0],[.04,.026,.215],'#dad5c6')
      rod([side*.099,.14,0],[side*.099,.15,0],.013,'#70695d',.01,6)
    }
    rod([0,.14,0],[0,.161,0],.059,'#606367',.055,12)
    rod([0,.161,0],[0,.188,0],.043,'#94968e',.035,12)
    rod([0,.188,0],[0,.729,0],.031,'#a7a4a1',.031,12)
    rod([0,.705,0],[0,.764,0],.034,'#d7d3c7',.065,12)
    // Convex station board with an enamel rim, rounded crown and two small
    // bevels at the lower corners. The same profile is visible from behind.
    function profile(inset,z) {
      const r=.282-inset, y=.747+inset
      const a=[[-r+.031,y,z],[r-.031,y,z],[r,y+.028,z]]
      for(let i=0;i<=24;i++) a.push([Math.cos(i*Math.PI/24)*r,1.574+Math.sin(i*Math.PI/24)*r,z])
      a.push([-r,y+.028,z])
      return a
    }
    const sections=[profile(.011,-.032),profile(0,-.022),profile(0,.022),profile(.011,.032),profile(.024,.033)]
    for(let i=0;i<sections[0].length;i++){
      const j=(i+1)%sections[0].length
      for(let k=0;k<4;k++) {
        const a=sections[k],b=sections[k+1]
        quad(a[i],a[j],b[j],b[i],['#b1b6b0','#e0e1d6','#fff9e7','#f3f0df'][k])
      }
      face([0,1.27,-.032],sections[0][j],sections[0][i],'#d6d6cc')
      face([0,1.27,.033],sections[4][i],sections[4][j],'#d7d4ce')
    }
    paint(0,1.702,.034,.229,.084,'#c8d5d8')
    type('夏野原',0,1.701,.035,.0053,'#778c9e')
    for (const side of [-1,1]) {
      const x=side*.13
      paint(x,1.465,.035,.26,.277,side<0?'#365e87':'#ba5259')
      paint(x,1.491,.036,.185,.119,side<0?'#557ca0':'#cd6b71')
      paint(x-.029,1.391,.036,.127,.049,side<0?'#6483a2':'#ce7677')
      const ink=side<0?'#8babc2':'#eca096'
      for(let i=0;i<3;i++) paint(x,1.517-i*.029,.037,.125-.015*i,.006,ink)
      const tip=x+side*.042
      face([tip,1.39,.037],[x+side*.007,1.409,.037],[x+side*.007,1.371,.037],ink)
      paint(x-side*.01,1.39,.0375,.054,.009,ink)
      for(const y of [.792,1.582]) rod([side*.243,y,.033],[side*.243,y,.04],.006,'#a4a89d',.005,6)
    }
    paint(-.048,1.253,.035,.342,.083,'#7b899b')
    block([0,1.181,.035],[.524,.012,.008],'#c4bfb8')
    for(const [y,base,ink] of [[1.082,'#acc492','#829f80'],[.931,'#dbadb7','#bb8f9f']]){
      paint(0,y,.035,.439,.124,base)
      paint(-.111,y+.026,.036,.154,.028,ink)
      for(let j=0;j<2;j++)paint(-.03,y-.009-.02*j,.036,.316-.042*j,.006,ink)
    }
    paint(-.112,.819,.035,.217,.031,'#bb7c79')
  }

  function postbox() {
    const {block,rod,face,cast,paint,type}=local(1.73,2.55,-.22)
    cast(0,0,[
      [-.02,.336,.218,.033,'#838278'],[.07,.336,.218,.033,'#aba89b'],
      [.097,.306,.188,.023,'#ddd2bb']
    ])
    block([0,.175,0],[.414,.168,.29],'#803e36')
    cast(0,0,[
      [.23,.328,.195,.021,'#8e312d'],[.253,.351,.218,.02,'#ae3c32'],
      [.286,.351,.218,.02,'#953733'],[.295,.356,.223,.02,'#cf4231'],
      [1.311,.356,.223,.02,'#dc4337'],[1.319,.356,.223,.02,'#a72e2a'],
      [1.327,.365,.234,.016,'#ed5640'],[1.352,.365,.234,.016,'#ef4935'],
      [1.36,.355,.224,.015,'#fb6348']
    ])
    // Separate service doors, receiving slots and the two schedule windows.
    block([0,.531,.223],[.64,.427,.008],'#8d302a')
    block([0,.532,.229],[.629,.414,.008],'#d03f35')
    for(const side of [-1,1]) {
      const x=.16*side
      block([x,1.047,.227],[.311,.492,.016],'#8d302d')
      block([x,1.038,.237],[.301,.457,.01],'#96a2a2')
      block([x,1.039,.245],[.286,.435,.01],'#535966')
      paint(x,.986,.251,.267,.299,'#e4e4d5')
      paint(x,.979,.252,.245,.249,'#d9e3e5')
      paint(x,1.086,.253,.214,.015,'#99b1bc')
      for(let i=0;i<6;i++) {
        paint(x,1.061-.031*i,.253,.22,.004,'#a5bbbf')
        for(let j=0;j<4;j++) {
          const w=random()*.014+.019
          paint(x-.081+j*.055,1.045-.031*i,.254,w,.005,'#91a4ad')
        }
      }
      for(let i=-1;i<2;i++)paint(x+i*.055,.983,.253,.004,.176,'#94a6ab')
      if(side>0) {
        paint(x,.898,.255,.173,.07,'#b25958')
        for(let j=0;j<4;j++) paint(x-.054+.036*j,.898,.256,.018,.028,'#f3d7be')
      }
      block([x,1.178,.254],[.283,.068,.014],'#342f38')
      block([x,1.142,.264],[.286,.011,.035],'#bfc6bc')
      block([x,1.252,.258],[.302,.06,.05],'#de4437')
      block([x,1.284,.265],[.304,.011,.063],'#fd6c4f')
      paint(x,1.251,.284,.123,.038,'#f2e6cf')
      paint(x,1.251,.285,.092,.013,'#8e9da5')
      for(const y of [.826,1.209]) for(const dx of [-.141,.141]) {
        rod([x+dx,y,.24],[x+dx,y,.255],.005,'#ccd2cf',.004,6)
      }
      for(const y of [.376,.672]) rod([side*.316,y,.234],[side*.316,y+.058,.234],.011,'#ba392f',.011,8)
      block([side*.356,.658,-.014],[.006,.664,.34],'#b93930')
      block([side*.36,.658,-.014],[.004,.65,.326],'#d34436')
    }
    block([0,1.04,.256],[.014,.469,.019],'#b1b9ad')
    const enamel='#fff4d7'
    type('郵便',0,.726,.235,.005,enamel)
    paint(0,.671,.235,.091,.013,enamel)
    paint(0,.648,.235,.091,.013,enamel)
    paint(0,.628,.235,.014,.044,enamel)
    type('POST',0,.578,.235,.0051,enamel)
    rod([.238,.533,.233],[.238,.533,.242],.019,'#8b4238',.018,10)
    rod([.238,.533,.243],[.238,.533,.246],.013,'#c8b894',.013,10)
    paint(.238,.533,.247,.004,.016,'#4e4841')
    for(let i=0;i<34;i++){
      const x=(random()-.5)*.57,y=.327+random()*.092
      face([x,y,.234],[x+.006+random()*.023,y+.002,.234],[x+.005,y+.005+random()*.01,.234],
           i%4?'#b33931':'#e4734e')
    }
  }
  bench()
  busStop()
  postbox()
}
