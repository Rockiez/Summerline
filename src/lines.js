import {PI,sin,cos,lerp,plus,random,clamp} from './geometry.js'

export const poles=[[6.26,31],[8.925,7.9],[5.08,-4.9],[-1.61,-21.88],[-1.415,-37.33],[1.935,-48.15]]
export const top=7.6925
// The seven wires form two tiers of three and four. The last pair
// share a lower bracket for the service line and its lighter messenger.
const wires=[-.633,-.446,-.145,.27,.206,.665,.51]
const lower=[0,1,1,0,1,0,1]
const metal='#d9e0ee',dark='#414356'
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=v=>v.map(x=>x/(Math.hypot(...v)||1))
const bezier=(a,b,c,d,n)=>Array.from({length:n+1},(_,i)=>{
  const t=i/n,mid=lerp(b,c,t)
  return lerp(lerp(lerp(a,b,t),mid,t),lerp(mid,lerp(c,d,t),t),t)
})
const rgb=c=>[c>>16,(c>>8)&255,c&255]
const fade=(a,b,k)=>'#'+lerp(rgb(a),rgb(b),clamp(k)).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('')
const spans=[null,
  [.07,.12,.25,.376,.47,.545,.465,.693,.637],
  [.097,.067,.061,.10,.081,.17,.108,.186,.155],
  [.337,.32,.32,.33,.257,.374,.25,.493,.457],
  [.41,.435,.41,.417,.42,.42,.406,.507,.447],
  [.17,.18,.18,.17,.18,.17,.18,.229,.19]]

export function lines({box,ball,tube,panel,tri,mesh},height){
  const rand=random(91)
  // A continuous tube with shared rings at bends. Narrow, asymmetric
  // light bands keep the sunlit edge readable on overhead silhouettes.
  function cord(path,r,sides=8,paint=null,kind=10){
    let old
    for(let k=0;k<path.length;k++){
      const axis=unit(plus(path[Math.min(k+1,path.length-1)],path[Math.max(0,k-1)],-1))
      const v=unit(cross(axis,[-.73,.62,-.30])),u=cross(v,axis)
      const ring=Array.from({length:sides},(_,i)=>{
        const a=paint?[-.17,.21,.75,1.66,2.58,3.53,4.49,5.54][i]:(i-.33)*PI*2/sides
        const normal=plus(u.map(v=>cos(a)*v),v,sin(a))
        const point=plus(path[k],normal,r)
        if(paint)return point
        const d=Math.max(.001,1-axis[2])
        return mesh.vertex(...point,normal.map(n=>127.5+127.5*n),kind,axis[0]/d,axis[1]/d)
      })
      if(old)for(let i=0;i<sides;i++){
        const j=(i+1)%sides
        if(paint)panel(old[i],old[j],ring[j],ring[i],4,paint[Math.floor(8*i/sides)])
        else mesh.quad(old[i],old[j],ring[i],ring[j])
      }
      old=ring
    }
  }
  const origins=poles.map(([x,z])=>[x,height(x,z),z])
  const tops=[7.82,8.13,origins[2][1]+top,7.71,8.1,7.59]
  const drops=[4.88,5.03,origins[2][1]+4.60,5.084,5.93,5.43]
  let prev
  for(let j=0;j<origins.length;j++){
    const origin=origins[j],detail=j===2,near=detail||j===0
    const p=(x,y,z=0)=>plus(origin,[x,y,z])
    const post=tops[j]-origin[1],low=drops[j]-origin[1]
    const shaft=y=>.16-.0048*Math.min(y,2.36)-.0095*Math.max(0,y-2.36)
    const rod=(x,y,z,r,h,col,n=8)=>tube(p(x,y,z),p(x,y+h,z),r,col,r,n)
    const N=detail?64:near?24:12
    // Each ring in a profile is [height, radius, paint down to predecessor].
    function turn(x,z,profile,count=N){
      const at=(a,[y,r])=>p(x+r*sin(a),y,z+r*cos(a))
      for(let i=0;i<count;i++){
        const l=(i/count-.5)*2*PI,h=((i+1)/count-.5)*2*PI
        for(let k=1;k<profile.length;k++){
          const last=profile[k-1],row=profile[k],mat=row[2]
          const paint=typeof mat==='string'?mat:mat((l+h)*.5)
          panel(at(l,last),at(h,last),at(h,row),at(l,row),4,paint)
        }
      }
    }
    const iron=a=>{
      if(a < -.49)return a < -2.3?'#d7d1c3':a < -1.04?'#fffdf1':a < -.88?'#eae8e4':a < -.64?'#dcdad8':'#e7e5e2'
      return fade(0x8496ae,0x9bafc8,.72*Math.exp(-((a+.51)**2)*7)+.12*sin(6*a))
    }
    const grain=(a,k)=>{
      const bright=a<-.749||a>2.96
      const base=bright?(a<-1.28?0xfff1e2:0xf2e2cf):a<-.62?0x938b83:a<-.47?0x7c7976:a<-.10?0x6a7074:a<.50?0x777e88:a<.93?0x606573:0x4a5061
      const surface=fade(base,bright?0xc4b3a5:0x555d69,.04*sin(a*21)+.056*rand()+.94*k)
      if(j===0){
        if(a>1.55&&a<2.34)return a<2.08?'#72747c':'#b09c8c'
        if(a< -1.7||a>2.34)return fade(0xf5e4d2,0xae9485,.18+.13*sin(13*a)+k*.24)
      }
      return surface
    }
    const hip=Math.min(2.36,post*.46),shoulder=Math.min(5.01,post*.745)
    turn(0,0,[[-.35,shaft(0)],[hip,shaft(hip),a=>grain(a,.92)],
      [shoulder,shaft(shoulder),a=>grain(a,.72)],[post-.025,shaft(post),a=>grain(a,0)]])
    const cuff=(y,h,w=.004)=>{
      const r=shaft(y)+w
      turn(0,0,[[y-.003,r-.002],[y,r,'#4b5367'],[y+h,r,iron],[y+h+.002,r-.004,a=>a<-.62?'#fcf6e3':'#53566a']],detail?40:10)
    }
    const cap=shaft(post)+.004
    const lid=post-.016
    turn(0,0,[[lid-.064,cap-.003],[lid-.063,cap,'#484957'],[lid-.0037,cap,iron],[lid,cap-.002,'#fffdf9'],[lid,.001,'#eee7d6']])
    for(const y of [1.425,2.31,2.754,3.905,4.038,4.52,5.19,5.74,6.31,post-.734]){
      if(y+.03<post-.096&&(!detail||y>1.5))cuff(y,.022)
    }
    if(detail){
      // Streaks of sun and scuffed paint on the dry side of the shaft.
      for(let i=0;i<86;i++){
        const a=-1.79+rand()*1.25,y=i<35?post-.078-rand()*.022:2.36+rand()*(post-2.46),w=.005+rand()*.04
        const d=(b,k)=>p((shaft(k)+.0007)*sin(b),k,(shaft(k)+.0007)*cos(b))
        const c=a<-.72?(i%3?'#f7ebd9':'#b6a493'):(i%3?'#7a7472':'#ac9990')
        tri(d(a,y),d(a+w,y),d(a+.042,y-.016-rand()*.32),c,null,4)
      }

      // Hand-painted contact shadows under the transformer and ladder pegs.
      const point=(a,h,r=.0011)=>p((shaft(h)+r)*sin(a),h,(shaft(h)+r)*cos(a))
      for(const [a,b,k,color] of [[-1.03,-.916,2.797,'#efdbba'],[-.924,-.868,2.707,'#f0d4b3'],[-.83,-.793,2.489,'#ad9586']]){
        panel(point(a,2.335),point(b,2.335),point(b+.02,k),point(a,k+.064),4,color)
      }
      const marks=random(516)
      for(let i=0;i<105;i++){
        const a=-1.74+marks()*2.44,w=.015+marks()*.103,y=2.43+marks()*(post-2.52)
        const color=a<-.75?(i%3?'#dfccb9':'#f3e8d7'):a<-.12?(i%3?'#737072':'#928880'):(i%3?'#606671':'#83868b')
        tri(point(a,y),point(a+w,y-.016),point(a+.014,y-.014-marks()*.13),color,null,4)
      }
      for(let i=0;i<12;i++){
        const a=-1.73+i*.11,b=a+.11
        panel(point(a,4.54),point(b,4.54),point(b,5.77),point(a,5.77),4,i<4?'#76717a':i<8?'#4c4b5c':'#605e6b')
      }
      for(const h of [2.391,3.29,4.095]){
        const tint=h>4?'#83595a':'#53515e'
        for(let i=0;i<10;i++){
          const a=-1.36+i*.098,b=a+.098
          const v=h-.191*i/10
          panel(point(a,v),point(b,v-.019),point(b,v-.041),point(a,v-.022),4,i<4?'#a37365':tint)
        }
        tri(point(-.389,h-.187),point(-.393,h-.214),point(-.327,h-.223),tint,null,4)
      }
      // A few bright seams of reflected sky on the stainless cap.
      for(const [a,w,tint] of [[-1.15,.043,'#f1f0ed'],[-.934,.044,'#e0ddd7'],[-.77,.03,'#fbf6ef'],[-.556,.026,'#fff9f7']]){
        const q=(b,d)=>p((cap+.0004)*sin(b),lid-d,(cap+.0004)*cos(b))
        panel(q(a,.005),q(a+w,.005),q(a+w,.061),q(a,.061),4,tint)
      }
      tube(p(.085,2.717,-.064),p(.147,2.717,-.064),.011,dark,.011,6)
    }
    for(const [i,y] of [1.974,2.384,2.804,3.287,3.68,4.095].entries()){
      const s=i%2?-1:1
      if(y>post-1.6)break
      const x=s*(i===0?.295:i===1?.251:i===2?.292:i===3?.272:.24)
      const z=-s*(i<2?.078:i===2?.035:0)
      const edge=p(s*.134,y,z*.49)
      tube(edge,p(x,y,z),.0083,metal,.0083,6)
      tube(p(x,y-.007,z),p(x,y+.033,z),.0085,metal,.0085,6)
      if(detail)tube(p(s*.126,y,z*.47),p(s*.155,y,z*.57),.016,dark,.012,6)
    }

    const rise=post-.1978
    const pitch=x=>-.00643*x, face=x=>.109-.0539*x
    const anchor=(x,tier,dh=0,depth=0)=>p(x,rise-.683*tier+pitch(x)+dh,face(x)+depth)
    const mounted=[]
    for(const tier of [0,1]){
      const w=tier?.548:.703
      const h=tier?-.151:-.1634
      const a=(x,y,z)=>anchor(x,tier,y+h,z)
      // Flat steel channel, retaining bolts, triangular brace and collar.
      for(const [dy,dz,ey,ez,color] of [
        [-.036,.032,.036,.032,'#95a7c1'],[.036,.032,.036,-.025,'#afbed3'],
        [.036,-.025,-.036,-.025,'#fcf7f1'],[-.036,-.025,-.036,.032,'#a3a37d']]){
        panel(a(-w,dy,dz),a(w,dy,dz),a(w,ey,ez),a(-w,ey,ez),4,color)
      }
      for(const s of [-1,1]){
        const x=w*s
        panel(a(x,.036,-.025),a(x,-.036,-.025),a(x,-.036,.032),a(x,.036,.032),4,'#9eaec3')
        const bottom=a(.032*s,-.401,-.015),end=a(x*.624+.021,-.025,-.015)
        cord([bottom,end],.010,8,['#e1e0d1','#c8d0dc','#9caac3','#90a1bb','#8292a9','#a7afc6','#b8c0cc','#dadfd6'])
        tube(a(.046*s+.019,0,.031),a(.046*s+.019,0,.037),.006,'#708395',.0055,9,4)
      }
      if(detail&&!tier){
        const shadow=(l,r,col)=>panel(a(l,-.036,.0327),a(l-.012,.036,.0327),a(r-.012,.036,.0327),a(r,-.036,.0327),4,col)
        shadow(.283,.302,'#8699b3')
        shadow(.293,.299,'#8094b0')
        // A painted steel channel catches short, broken slivers of light.
        const scuff=random(846)
        for(let i=0;i<146;i++){
          const x=(scuff()-.5)*1.34,y=.068*scuff()-.034,dx=.004+scuff()*.026
          const ink=['#90a3bc','#94a6c0','#9caec6','#91a4bf'][i%4]
          const bend=(scuff()-.57)*.009
          tri(a(x,y,.0324),a(x+dx,y+bend,.0324),a(x+dx*.53,y+.0006+scuff()*.0035,.0324),ink,null,4)
        }
        for(const s of [-1,1]){
          const x=.046*s+.019
          tube(a(x+.0012,.0005,.0376),a(x+.0012,.0005,.0383),.0052,'#99abc2',.0049,10,4)
          tube(a(x-.0035,-.003,.038),a(x-.0042,-.001,.038),.00082,'#b9bb9f',.00067,5,4)
        }
      }
      cuff(rise-.683*tier+h-.396,.023)
    }
    const ceramic=a=>a<-1.19?'#b5b6bc':a<-.89?'#a9a9a9':a<-.46?'#9298a9':a<.45?'#999eac':'#838ca0'
    const underside=a=>a<-.92?'#777569':a<-.60?'#716e60':a<.45?'#83806c':'#66655b'
    for(let i=0;i<wires.length;i++){
      const x=wires[i],tier=lower[i]
      const y=rise-.683*tier+pitch(x),z=face(x)
      mounted.push(p(x,y,z))
      if(detail){
        turn(x,z,[[y-.135,.025],[y-.12,.025,metal],[y-.118,.009,metal],[y-.081,.009,a=>a<-.57?'#a3aabf':'#78829b'],
          [y-.082,.047,underside],[y-.074,.051,underside],[y-.071,.051,'#929186'],[y-.06,.049,ceramic],
          [y-.05,.027,ceramic],[y-.033,.027,ceramic],[y-.033,.042,underside],
          [y-.026,.044,underside],[y-.017,.043,ceramic],[y-.014,.038,a=>a<-.47?'#b4aaa1':'#96989f'],[y-.009,.025,ceramic],[y+.006,.019,ceramic],
          [y+.007,.026,underside],[y+.022,.025,ceramic],[y+.024,0,'#d5d3c6']],30)
      }else{
        rod(x,y-.134,z,.014,.149,metal,5)
        for(const h of [-.082,-.033])tube(p(x,y+h,z),p(x,y+h+.018,z),.046,'#edecdd',.032,6)
      }
    }
    const foot=p(.174,low,-.022)
    mounted.push(foot,plus(foot,[0,.038,0]))
    if(j){
      for(let i=0;i<mounted.length;i++){
        const thick=i>=7,jacket=i===7
        const steps=detail||j===3?30:j>3?12:18
        const a=prev[i],b=mounted[i],sag=spans[j][i]
        if(j===2&&thick){
          // A short strain relief at the service clamp.
          mounted[i]=plus(foot,[.077,-.111+(i===8?.028:0),.608])
          cord([mounted[i],b],jacket?.016:.0038)
        }
        const span=Array.from({length:steps+1},(_,k)=>{
          const t=.5-.5*cos(PI*k/steps)
          const hook=j===2?12.8*(1-t):0
          const eased=hook*Math.exp(-1.75*hook)
          const sweep=i===0?.11*eased:0
          const droop=i===3?.12*eased:0
          const bow=j===3&&thick?.051*8*t*(1-t)*(1-t):0
          const drift=j===3&&!thick?(i===0?.099:i===1?.06:i===2?.038:.006)*4*t*(1-t):0
          return plus(lerp(a,mounted[i],t),[sweep+bow+drift,-4*sag*t*(1-t)-droop,0])
        })
        cord(span,thick?(jacket?.0164:.0041):.00885,j>3?7:12)
      }
    }
    if(j===2)for(const i of [7,8]){
      const support=plus(foot,[-.112,-.02+(i===8?.029:0),-.492])
      cord([i===7?foot:plus(foot,[0,.038,0]),support],i===7?.016:.0038)
      mounted[i]=support
    }
    prev=mounted
    box(foot,[.112,.12,.109],dark)
    tube(p(.09,low),foot,.037,metal)
    cord(bezier(p(.148,low,-.03),p(.166,low-.278,-.098),p(.256,low-.258,-.13),p(.167,low,.012),near?16:7),.009,6)


    // Transformer, staggered ribs and two upper bushings.
    const tx=detail?-.397:-.426,tz=.017
    const base=post-2.578+[.129,0,-.035,.302,.575,.362][j]
    const tap=(x,h,z=0)=>p(tx+x,base+h,tz+z)
    for(const h of [.095,.551])box(tap(.22,h),[.34,.066,.082],'#9c9fa5')
    const rim=a=>a<-.83?'#fffde8':a<.8?'#93a1b3':'#718294'
    const tank=a=>a<-.85?'#dedbcb':a<-.2?'#63778a':a<.45?'#78869a':'#637385'
    turn(tx,tz,[[base,.002],[base,.192,'#8a9368'],[base+.015,.194,rim],[base+.034,.173,rim],
      [base+.72,.173,tank],[base+.72,.19,iron],[base+.736,.19,rim],
      [base+.78,.125,'#d3d5d4'],[base+.78,.001,'#ebe7d9']],detail?22:10)
    if(detail){
      // Reflected grass in small irregular patches across the underside.
      const patch=(d,tint,points)=>{
        const pt=([x,z])=>tap(x,d,z)
        for(let i=2;i<points.length;i++)tri(pt(points[0]),pt(points[i-1]),pt(points[i]),tint,null,4)
      }
      patch(-.001,'#778057',[[-.15,.032],[-.127,.108],[-.044,.17],[.133,.111],[.174,.025],[.091,-.024],[.052,.026],[-.035,.023]])
      patch(-.002,'#6d7650',[[-.163,.026],[-.098,.021],[-.071,.09],[-.17,.057]])
      patch(-.003,'#959f75',[[-.11,-.056],[-.084,.047],[.009,.029],[.048,-.05],[-.012,-.102]])
      patch(-.004,'#7c845d',[[-.162,-.059],[-.112,-.121],[.152,-.029],[.07,-.026],[.036,-.051]])
      patch(-.005,'#99a47e',[[-.147,-.083],[-.084,-.141],[-.01,-.102]])
      patch(-.006,'#828d68',[[.12,-.117],[-.023,-.157],[-.101,-.13]])
      const grain=random(446)
      for(let i=0;i<24;i++){
        const a=grain()*PI*2,r=.149*Math.sqrt(grain()),x=r*cos(a),z=r*sin(a)
        const w=.006+grain()*.014,h=.003+grain()*.009
        patch(-.0065-i*.000003,i%2?'#818b61':'#8b946b',[[x-w,z],[x+.71*w,z+h],[x+w,z-.6*h],[x-w*.24,z-h]])
      }
      // The bright end of the clamped lid stands proud of the tank.
      const lip=Array.from({length:18},(_,i)=>{
        const a=-1.96+i*.123
        return tap(.196*sin(a),.743,.196*cos(a))
      })
      cord(lip,.0058,8,['#fff9ef','#d6dddf','#6b7c8e','#424b5e','#41536b','#47516a','#8395ac','#efefe1'])
      cord(bezier(tap(-.184,.231,.015),tap(-.264,.668,.015),tap(-.263,.794,.024),tap(-.05,.797,.032),21),.0061,8,null,12)
      for(let i=0;i<21;i++){
        const a=-1.1+rand()*2.39,y=.11+rand()*.575,w=.012+rand()*.12
        const pt=(b,k)=>tap(.175*sin(b),k,.175*cos(b))
        tri(pt(a,y),pt(a+w,y),pt(a+.15,y-.03-rand()*.102),i%2?'#697c89':'#8795a6',null,4)
      }
    }
    for(let i=0;i<(near?11:6);i++){
      const a=-.75-i*(near?.297:.58)
      box(tap(sin(a)*.207,.406,cos(a)*.207),[.019,.454,.086],'#8a94a3',a)
      if(near)box(tap(sin(a)*.247,.401,cos(a)*.247),[.018,.466,.01],'#f7eada',a)
    }
    box(tap(.031,.378,.171),[.12,.066,.014],dark)
    box(tap(.031,.384,.183),[.108,.042,.01],'#dba65c')
    for(let i=0;i<2;i++){
      const x=tx+(i?1:-1)*.087
      rod(x,base+.764,tz,.023,.097,dark,6)
      for(const h of [.794,.821])rod(x,base+h,tz,.034,.012,'#e9e4d2',6)
    }
    const a0=anchor(wires[0],0,-.028,.032)
    const a1=anchor(wires[3],0,-.020,.024)
    cord(bezier(a0,p(-.799,rise-.302,.269),p(-.407,base+1.46,.134),tap(-.087,.853),near?32:9),.0064,8,null,12)
    const bend=p(.122,rise-.349,.225)
    const tail=bezier(a1,p(.279,rise-.184,.176),p(.268,rise-.296,.226),bend,near?21:5)
    const turnDown=p(-.195,rise-.482,.212)
    const sweep=bezier(bend,p(-.011,rise-.397,.227),p(-.122,rise-.44,.212),turnDown,near?19:6)
    const end=bezier(turnDown,p(-.373,rise-.573,.212),p(-.354,base+1.468,.21),tap(.087,.853),near?22:8)
    cord([...tail,...sweep.slice(1),...end.slice(1)],.0056,8,null,12)
    for(let k=0;k<3;k++){
      const x=-.20+.058*k
      const lug=anchor(x,1,-.20,.008),hub=tap(.069+.043*k,.60,.139-.019*k)
      tube(lug,plus(lug,[0,.057,0]),.016,dark,.016,6)
      tube(hub,plus(hub,[0,.067,0]),.021,dark,.015,6)
      cord(bezier(lug,plus(lug,[.032,-.21,.098]),plus(hub,[.105,.245,.063]),hub,near?12:5),.008,6)
    }

    const wrap=(a,b,lo,hi,color,r=.16,slope=0,kind=0)=>{
      const pt=(q,y)=>p(sin(q)*r,y+q*slope,cos(q)*r)
      const count=Math.ceil((b-a)*(detail?8:3))
      for(let i=0;i<count;i++){
        const l=a+(b-a)*i/count,h=a+(b-a)*(i+1)/count
        panel(pt(l,lo),pt(h,lo),pt(h,hi),pt(l,hi),kind,color)
      }
    }
    // Small warning bands are only fitted at the near, exposed bases.
    if(j<3){
      wrap(-PI,PI,.02,.759,'#494454',.163)
      for(let i=0;i<3;i++)for(let k=-1;k<=1;k++){
        const y=.13+i*.309
        const a=Math.max(-PI,-y/.154+k*2*PI),b=Math.min(PI,(.755-y-.142)/.154+k*2*PI)
        if(b>a)wrap(a,b,y-k*2*PI*.154,y+.142-k*2*PI*.154,'#ffbf4c',.167,.154)
      }
    }
    if(!detail)continue
    // Curved enamel notice and two registration bands.
    wrap(-1.19,2.106,1.175,2.336,'#737a88',.157,0,4)
    wrap(-1.19,-.595,1.175,1.526,'#f1cab9',.158,0,4)
    wrap(-1.19,2.106,1.526,2.336,'#bacddd',.158,0,7)
    wrap(-1.19,2.106,1.207,1.302,'#232b53',.16,0,4)
    wrap(-1.19,2.106,1.175,1.187,'#232b53',.16,0,4)
    wrap(-.593,1.008,1.404,1.473,'#36416c',.16,0,4)
    wrap(-.593,.49,1.342,1.378,'#693f53',.16,0,4)
    wrap(-.593,.35,1.222,1.257,'#756847',.163,0,4)
    wrap(-.593,-.516,1.222,1.257,'#e0ac75',.164,0,4)
    // Bent street-light neck and shaped lamp housing.
    const neck=bezier(p(.003,3.899,.122),p(-.092,4.143,.256),p(.025,4.442,.615),p(.098,4.462,.81),26)
    cord(neck,.0205,8,['#fffdf2','#fffbe6','#d0d3b9','#b7bc9e','#aeb18d','#9b9d87','#f4f4d7','#fcf9ed'])
    const lamp=p(.13,4.47,1.041)
    const housing=[[-.024,-.27],[-.086,-.051],[-.092,.108],[-.071,.164],[-.041,.188],[.032,.19],[.071,.151],[.086,.09],[.092,-.057],[.016,-.27]]
    const vertex=([x,z],y)=>plus(lamp,[x*1.065+.126*z,y,z*1.096])
    for(let i=0;i<housing.length;i++){
      const a=housing[i],b=housing[(i+1)%housing.length]
      tri(vertex(a,.005),vertex(b,.005),plus(lamp,[0,.005,0]),'#a7ac84',null,4)
      tri(vertex(a,.044),vertex(b,.044),plus(lamp,[0,.069,0]),metal)
      panel(vertex(a,.005),vertex(a,.044),vertex(b,.044),vertex(b,.005),4,i<3?'#fefbed':'#d8cba5')
    }
    const glass=(t,r)=>plus(lamp,[.068*cos(t)*r+.016*sin(t),-.014*(1-r*r),.15*sin(t)*r])
    for(let i=0;i<32;i++)tri(glass(0,0),glass(PI*i/16,1),glass(PI*(i+1)/16,1),'#fffffb',null,4)
  }

  // Orange road mirror. Pale facets on its shallow convex face catch
  // the colour of the sky, with a wider safety lip on the outer edge.
  const x=-.384,z=-12.47,y=height(x,z),post='#e96225'
  tube([x,y-.34,z],[x,y+2.545,z],.042,post,.04,14)
  tube([x,y+2.478,z],[x,y+2.549,z],.042,'#d76a23',.042,14,4)
  tube([x-.007,y-.34,z+.038],[x-.007,y+2.54,z+.038],.005,'#e58931',.005,6,4)
  box([x,y+1.39,z+.05],[.34,.13,.036],'#ced1d3')
  box([x,y+1.39,z+.071],[.302,.092,.014],'#525374')
  box([x+.017,y+1.39,z+.08],[.205,.051,.009],'#a53e4c')
  const m=(h,v,d)=>[x-.024+h*.965+.26*d,y+2.025+v,z+.118-h*.26+.965*d]
  const mirror=(a,r,d)=>m(r*cos(a)-(r>.395?.049*(1-cos(a))*.5:0),r*sin(a),d)
  const orange=a=>fade(0xa74834,0xe87327,.39+.64*sin(a)-.28*cos(a))
  for(let i=0;i<48;i++){
    const a=i*PI/24,b=(i+1)*PI/24
    const ring=(r,d,s,t,color)=>panel(mirror(a,r,d),mirror(b,r,d),mirror(b,s,t),mirror(a,s,t),4,color)
    ring(.397,-.09,.412,-.038,'#cd6223')
    ring(.412,-.038,.412,.032,orange(a))
    ring(.412,.032,.382,.035,orange(a))
    ring(.382,.033,.38,.018,'#804a45')
    const tone=(.57+.34*sin(a)-.12*cos(a))
    const paint=fade(0x939ba2,0xa3b1c5,tone)
    ring(.38,.018,.325,.041,paint)
    tri(mirror(a,.325,.041),mirror(b,.325,.041),mirror(0,0,.055),paint,null,4)
    tri(mirror(a,.397,-.09),mirror(b,.397,-.09),mirror(0,0,-.09),'#c4572d',null,4)
  }
  // A few broad silver strokes break up the polished reflection.
  for(const [u,v,l,w,color] of [[-.16,.25,.31,.106,'#a6b0bc'],[-.227,.168,.15,.056,'#a9b1bb'],
    [-.075,.246,.248,.046,'#abb6c5'],[.032,.29,.139,.052,'#b2bbcb'],
    [.175,.168,.302,.041,'#9ea9b4'],[-.248,.086,.28,.1,'#9da6ad'],[.069,.181,.266,.025,'#a6afba']]){
    const uv=(a,b)=>m(a,b,.059)
    tri(uv(u,v),uv(u+w,v-w*.58),uv(u+l*.44,v-l),color,null,4)
  }
}
