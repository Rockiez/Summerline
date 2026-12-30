import {mesh,noise,random,clamp,mix,smooth,lerp,abs,min,max,PI,sin,cos,hypot,floor} from './geometry.js'

// Track centre at successive depths, interpolated as a C1 cubic.
const bends=[[-120,9],[-68,6],[-51,1],[-42,-.8],[-34,-3],[-24,-7.1],[-19,-6.75],[-14,-4],[-9,-.15],[-4,2.65],[0,3.98],[5,5.76],[10,6.13],[18,5.35],[28,4.25],[43,5.7],[90,2],[120,4]]
function survey(z){
  let k=1
  while(k<bends.length-3&&z>bends[k+1][0])k++
  const [a,A]=bends[k-1],[b,B]=bends[k],[c,C]=bends[k+1],[d,D]=bends[k+2]
  const t=clamp((z-b)/(c-b))
  return mix(B,C,t*t*(3-2*t))+(c-b)*t*(1-t)*((C-A)/(c-a)*(1-t)-(D-B)/(d-b)*t)
}
function road(z){
  return survey(z)-1.03*smooth(-5,-9,z)*smooth(-17,-12,z)
    -.23*smooth(13,17,z)*smooth(23,18,z)+.3*smooth(18,23,z)*smooth(28,23,z)
    -.76*smooth(30,39,z)*smooth(66,47,z)
}
function pad(x,z){
  return min(hypot((x-.57)*.55,(z+.252-.222*x)*1.39)-1,hypot(x-1.73,z-2.55)-.6)
}
function roadWidth(z){
  return 1.36+.19*smooth(-3,-10,z)-.91*smooth(-15,-34,z)+.11*sin(z*.72)+.13*smooth(8,13,z)+.41*smooth(4.,.7,abs(z+3.9))+.27*smooth(0,2,z)*smooth(5.5,3,z)-.26*smooth(16,22,z)*smooth(32,25,z)
}

// The foundations keep their original survey datum while the surrounding
// shoulders rise gently. The short east bank has two crests, with a dip
// between them to separate seed heads from the more distant meadow.
export function foundation(x,z){
  const d=hypot(x,z),side=x-survey(z),dx=abs(side)
  const rolling=.22*sin(x*.54+z*.44)+.13*cos(z*.79-x*.45)+.29*noise(x*.42,z*.38)
  const verge=smooth(1.14,3.3,dx)*smooth(.1,2.18,pad(x,z))
  const bank=smooth(9,15,z)*smooth(36,26,z)*smooth(1.15,3.9,-side)
  const near=verge*(.125+rolling*.82)+smooth(4,12,d)*(.126*sin(z*.35)+.078*cos(x*.67))
  const far=.57*sin(.14*x+.049*z)+.52*cos(.175*z+.03*x)+.58*noise(x*.14,z*.12)
  // Leave a notch between two broad hills in the direction of the road.
  const flank=smooth(.08,.64,abs(x)/(d+.001))
  const ridge=flank*mix(12.3,8.15,smooth(-35,28,z))+sin(.056*z+.06*x)*1.17+.46*cos(.21*x)
  return .32*smooth(11,18,z)*smooth(25,19,z)*smooth(1.2,3.,-side)+near*(1-smooth(16,33,d))+bank*.58-1.02*smooth(13,26,z)
      +smooth(10,35,d)*far + smooth(29,94,d)*(ridge-1.18)+1.29*smooth(15,32,-z)*smooth(75,41,-z)
}

export function height(x,z){
  const g=foundation(x,z),side=x-road(z)
  const ramp=smooth(-5.8,-10.5,z)*smooth(-19.8,-14.6,z)
  const east=ramp*smooth(-.4,2.4,x)*smooth(11,6,x)
  const hollow=.092*sin(1.24*x+.41*z)+.074*sin(z*2.33+x*.69)
  const shoulder=.55+.66*smooth(-10.9,-15.4,z)+hollow-.33*smooth(4.5,6.1,x)*smooth(-11,-14,z)
  const verge=smooth(-4.6,-8.5,z)*smooth(-19,-14,z)
  const roadBank=.14*verge*smooth(1.07,1.96,side)*smooth(-.35,2.,x)*smooth(-4.9,-6,z)
  const west=smooth(-2.6,-5.,side)*smooth(-3,-11,z)*smooth(-22,-13,z)
  const hill=smooth(-1.1,-4.5,x)*smooth(11,3,z)*smooth(-14,-5,z)
  const fold=.64*hill+.24*smooth(-.74,-2.6,x)*smooth(5,2,z)*smooth(-7,-2,z)
  const radius=hypot(x,z)
  const ridge=smooth(35,88,radius)*smooth(15,-20,z)
  const bearing=-x/(radius+.01)
  const horizon=-1.51+1.87*smooth(.47,.54,bearing)
    +5.35*smooth(.8,.99,bearing)+5.3*smooth(-50,-18,z)*smooth(.88,.969,bearing)
    +1.38*smooth(.41,.68,bearing)*smooth(.91,.7,bearing)
  const rise=.72*smooth(-16,-23,z)*smooth(-33,-25,z)
    +.48*smooth(-28,-36,z)*smooth(-43,-38,z)
    +(2.46+.51*smooth(5,-1,x))*smooth(-36,-49,z)*smooth(-65,-50,z)
  const south=smooth(11,19,z)*smooth(31,24,z)
  // The western ridge runs behind the bus stop. A lower spur reaches
  // across the distant bend, visible between the pole and its two spans.
  const plateau=smooth(-47,-73,x)*smooth(32,10,z)*(
      7.51*smooth(-10,9,z)-3.93*smooth(-4,-15,z)*smooth(-33,-18,z)
      +2.63*smooth(-28,-39,z)*smooth(-58,-46,z))
  const spur=smooth(-37,-59,z)*smooth(-79,-65,z)*(
      2.23*smooth(-14,-29,x)*smooth(-43,-31,x)+.49*smooth(-39,-54,x))
    +1.12*smooth(-33,-44,z)*smooth(-55,-45,z)*smooth(-5,-10.8,x)*smooth(-23,-12,x)
    +smooth(-36,-45,z)*smooth(-58,-49,z)*(.36*smooth(-8,-4,x)*smooth(17,6,x)
      -.17*smooth(-10,-7,x)*smooth(-4,-7,x))
  const downs=smooth(40,84,z)*(.48+1.89*smooth(23,14,x)+1.12*smooth(3,-19,x))
    -1.08*smooth(40,65,z)*smooth(24,38,x)
    -1.71*smooth(49,74,z)*smooth(98,78,z)*smooth(-15,-34,x)
    +smooth(-48,-86,z)*1.32*smooth(37,55,x)
    -.92*smooth(-71,-94,z)*smooth(-21,-48,x)*smooth(-95,-70,x)
  const riseSouth=smooth(18,32,z)*smooth(64,34,z)
    *(.65+.56*smooth(6,12,x))*(1-smooth(2.2,.7,hypot(x-6.26,z-31)))
  const slope=mix(g,shoulder,east)+roadBank*(1.-east)+west*1.22+fold+ridge*horizon+plateau+spur+downs
    +south*(.68-.78*smooth(-1.5,-3.6,side))-.85*smooth(32,95,z)+riseSouth
    +rise*smooth(16,4,abs(x))+.58*smooth(-11,-18,z)*smooth(-25,-19,z)*smooth(-2,-6,x)
    +.62*smooth(-9,-14,z)*smooth(-20,-16,z)*smooth(-1.3,-3.2,side)
    -.28*smooth(1.8,.3,hypot(x-1.07,z+9.69))
    -.24*smooth(-1,-3.4,side)*smooth(-6,-9,z)*smooth(-14,-11,z)
    +.27*smooth(-27,-31,z)*smooth(-43,-36,z)*smooth(4,11,-x)
    +.22*smooth(-4,-9,z)*smooth(-16,-14,z)*smooth(1.7,1.95,side)*smooth(-.3,-1.7,x)
  if(z<=11||z>=46)return slope
  const camber=.161+.37*smooth(14,34,z)+.014*sin(z*1.09+1.54*x)
    -.445*smooth(20,30,z)*smooth(37,32,z)*smooth(4.12,6.36,x)
    +.14*smooth(22,28,z)*smooth(7,11,x)
  const bank=smooth(-2.44,-1.21,side)*smooth(5.9,2.62,side)
  return mix(slope,camber,smooth(11,15,z)*smooth(46,36,z)*bank)
}

const palette=[[40,68,74],[61,90,79],[115,135,84],[162,174,91],[196,199,105],[223,220,135],[246,239,174]]
function grassColor(t,cool){
  const v=clamp(t)*5.999,k=floor(v)
  const c=lerp(palette[k],palette[k+1],v-k)
  c[0]-=cool*21;c[1]-=cool*5;c[2]+=cool*13
  return c
}
// Fresh growth on the far crest, bleached straw on the near one. The colour
// of a group is shared by the broad stroke and its fine companion leaves.
const straw=[[52,78,79],[81,102,81],[137,141,87],[179,171,99],[210,201,123],[234,226,156],[247,242,181]]
function goldColor(t){
  const v=clamp(t)*5.999,k=floor(v)
  return lerp(straw[k],straw[k+1],v-k)
}
function eastBank(x,z){
  return smooth(1.9,3.3,x)*smooth(9,6.7,x)*smooth(-5.4,-8,z)*smooth(-17,-14.2,z)
}
function pigment(x,z,l,cool){
  const col=grassColor(l,cool)
  const east=eastBank(x,z)
  if(!east)return col
  const green=smooth(-10,-14,z)
  return lerp(col,lerp(goldColor(l),[col[0],col[1]+5,col[2]+18],green),east)
}
function light(x,z){
  const clouds=noise(.22*x+2.9,.26*z+1.4)
  const wave=noise(x*.61-z*.35,z*.88+x*.29)
  const spots=noise(1.44*x,1.88*z)
  const stripe=.5+.5*sin(2.38*z+.83*x+2.88*clouds+wave)
  const swale=.48*smooth(2.35,.63,hypot((x+.14)*.76,z-.91))
    +.52*smooth(1.33,.18,hypot(x-2.2,z-1.62))
    +.545*smooth(1.97,.57,hypot(x+.56,z+.82))+.38*smooth(1.32,.22,hypot(x-.3,z-1.17))+.54*smooth(1.06,.38,hypot(x-1.95,z-.24))
  const side=x-road(z)
  const lip=smooth(8,14,z)*smooth(32,24,z)*smooth(.59,.06,abs(side+1.51))
  const gap=smooth(9,3,hypot(x-4,z+10))
  const sun=smooth(2,5,-x)*smooth(-11,-2,z)
  const bright=.425+.6*(clouds-.46)+.556*(wave-.5)+.165*(spots-.5)+.22*(stripe-.47)+.03*sun
  const shoulder=smooth(2,8,-x)*smooth(-27,-17,z)*smooth(-3,-9,z)
  const gust=z-.22*x+.18*sin(1.9*x)+.33*wave
  const pocket=smooth(1.06,.17,hypot(.92*(x-5.16),1.3*(z+8.5)))
  const gold=.425+.26*(wave-.5)+.119*(spots-.5)+.098*cos(3.94*(gust+10.29))
    +.16*smooth(-11,-14,z)+.137*smooth(5.48,6.02,x)
    -.14*pocket-.23*smooth(-11,-8,z)*smooth(3,.8,x)
  const tone=shoulder*(-.028+.41*(wave-.5)) + mix(bright,gold,gap)-swale*.73-.49*lip+.056*smooth(9,14,z)*smooth(1.65,2.35,-side)+.026*smooth(11,14,z)*smooth(1.2,2.6,side)
    +.26*smooth(.61,.14,hypot((x-3.58),.55*(z-15.28)))-.14*smooth(.9,.4,hypot(x-2.39,z-.52))
  const verge=.26*smooth(.86,.25,hypot(x-1.79,z+.17))+.29*smooth(1.34,.16,hypot(x-1.29,z-.61))
    -.3*smooth(1.08,.52,hypot(x-1.14,z+1.28))+.12*smooth(13,20,z)*smooth(36,26,z)*smooth(6.2,8.1,x)
  return (tone<.135?.135+(tone-.135)*.34:tone)+verge
}
function grassMask(x,z){
  const dx=abs(x-road(z)),edge=dx-roadWidth(z)
  const split=.76*noise(.99*x,1.57*z)+.24*noise(6*x,5*z)-.5
  const dist=min(edge,pad(x,z))
  const m=smooth(-.25,.27,dist+split*.73)
  const meander=.073*sin(1.26*z)+.14*split-.078*smooth(9,15,z)+.14*smooth(17,22,z)
  const band=abs(x-road(z)-meander)
  const strip=smooth(.42,.09,band+.21*split)*smooth(.095,.53,noise(3.7,z*.76)+.20*noise(x*5,z*5)+.05*smooth(3,-1,z))
  return m+(1-m)*strip*.41*smooth(-5,-1,z)*(1-smooth(.53,3.7,z)*smooth(7,5,z))*max(smooth(15.85,16.55,z),smooth(14,10,z))
}

// Each brush mark is projected onto the real topography. Long ragged edges
// cross grid cells without leaving floating planes on the horizon.
export function heath(){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=2048
  const g=sheet.getContext('2d',{alpha:false}),rand=random(3440)
  g.fillStyle='#8b9e6a';g.fillRect(0,0,2048,2048)
  g.setTransform(8,0,0,8,1024,1024)
  for(const [n,r] of [[6000,14],[14500,5.2],[24300,1.8]]){
    for(let i=0;i<n;i++){
      const x=rand()*258-129,z=rand()*258-129
      const value=.334+.47*(noise(.048*x, .116*z)-.5)+.22*(noise(x*.103,z*.296)-.5)
        -.063*cos(z*.085+x*.033)+.36*(rand()-.48)
      const tint=noise(x*.062,z*.067)
      const [red,green,blue]=grassColor(value,tint)
      const w=r*(rand()*.67+.26),h=w*(.25+rand()*.41)
      const slope=.09*sin(.123*x+.113*z)+rand()*.16-.10
      g.fillStyle='rgb('+floor(red)+','+floor(green)+','+floor(blue)+')'
      g.beginPath()
      for(let k=0;k<=6;k++){
        const s=k/3-1
        g.lineTo(x+w*s,z+w*s*slope-h*(1-s*s*.37)*(.72+.4*rand()))
      }
      for(let k=6;k>=0;k--){
        const s=k/3-1
        g.lineTo(x+w*(s+.31),z+w*s*slope+h*(1-s*s*.41)*(.52+.66*rand()))
      }
      g.fill()
    }
  }
  return sheet
}
export function terrain(){
  const m=mesh(390000),steps=[]
  for(let t=0;t<146;t+=.091+.013*max(0,t-7)+.045*max(0,t-30))steps.push(t)
  const coords=steps.slice(1).reverse().map(t=>-t).concat(steps)
  for(let j=0;j<coords.length;j++)for(let i=0;i<coords.length;i++){
    const x=coords[i],z=coords[j],d=hypot(x,z)
    const mask=grassMask(x,z)
    const wave=noise(x*.76,z*2.7),cool=noise(x*.22,z*.32)
    const chalk=.282+.22*noise(x*.26,z*.88)+.26*wave+.12*noise(x*4,z*9)
    let earth=lerp([172,150,117],[250,225,190],chalk)
    const margin=x-road(z)+roadWidth(z)+.21*(wave-.5)
    const shade=.67*smooth(.69,.09,abs(margin-.27))*smooth(9,12,z)
    earth=lerp(earth,[133,109,97],.86*smooth(.51,-.68,pad(x,z))+shade+.18*smooth(.26,.0,abs(margin)))
    const track=smooth(10,14,z)*smooth(.74,.37,abs(x-road(z)))
    const field=pigment(x,z,mix(light(x,z)-.08,.402+.093*wave,track),cool)
    const color=lerp(earth,field,max(smooth(.01,.55,mask),smooth(35,42,-z)))
    const cover=max(smooth(.08,.87,mask),smooth(28,40,-z),smooth(35,44,z))
    const n=m.vertex(x,height(x,z),z,color,2,mask,cover)
    const w=coords.length
    if(i*j)m.quad(n-w-1,n-w,n-1,n)
  }
  return m.finish()
}

export function meadow(){
  const out=[],rand=random(15514)
  // Sample more densely near the bench and on the reverse-facing stretch.
  for(const [inner,outer,groups,count] of [[0,10,12500,7],[10,20,14400,5],[20,39,10600,4],[0,0,6200,5]]){
    const m=mesh(groups*count*7)
    for(let i=0;i<groups;i++){
      const angle=rand()*PI*2,dist=Math.sqrt(mix(inner*inner,outer*outer,rand()))
      const z=outer?dist*sin(angle):10+rand()*21
      const x=outer?dist*cos(angle):road(z)+(rand()-.5)*13
      const range=hypot(x*.91,z-3)
      const far=smooth(16,36,range)*(1-.86*smooth(7,16,z))
      const scale=1+smooth(5,23,range)*1.16+far*2.35
      const edge=grassMask(x,z)
      if((edge<.02&&rand()>.07)||far>.98)continue
      const cool=noise(.37*x+13.45,.38*z)-.27-.45*smooth(4.,.12,hypot(x-4,z+8))
      const flow=noise(x*.83+.74,z*.9)
      const t=light(x,z)+(rand()-.5)*.072
      const flex=.132+.47*flow+.19*sin(z*1.24+x*.55)+.17*eastBank(x,z)
      const broad=rand()>.68, seed=.71+.38*rand()
      const fine=rand()<.128
      const meadowHeight=.716+.403*noise(x*1.15,z*1.91)
      for(let b=0;b<count;b++){
        const px=x+(rand()-.5)*.31*scale,pz=z+(rand()-.5)*.29*scale
        const power=grassMask(px,pz)
        if(power<.027)continue
        const h0=height(px,pz),flick=rand()
        const thin=fine||rand()<.061,long=thin&&rand()>.34
        const pathEdge=smooth(1.6,2.39,px)*smooth(2.1,.8,abs(pz-.61))*smooth(3.61,2.51,px)
        const track=smooth(9,14,pz)*smooth(.78,.4,abs(px-road(pz)))
        const reverse=smooth(11,15,pz)*smooth(28,20,pz)
        const h=(.226+.264*power)*power*seed*meadowHeight*(.8+flick*.415)*(1.-.4*pathEdge)*(1-.42*track)
           *(long?1.249:1)*(1-.83*far)*(.64+.36*smooth(.16,1.19,pad(px,pz)))*(1-.46*smooth(5,10,px)*smooth(9,20,pz))
           *(1-.15*reverse*smooth(4,2.68,px))
        const w=(thin?.002+rand()*.0037:broad?.101:.057)*(.5+rand())*scale*(.16+power*.84)*(1-.26*smooth(10,14,pz))
        const a=(rand()-.5)*2.48
        const wx=w*cos(a),wz=w*sin(a)
        const slope=flex+.54*(rand()-.5)+(thin?.76*(rand()-.64):0)
        const dx=h*slope*(1.-.54*pathEdge),dz=h*(rand()-.59)*.74
        const roadside=power<.68&&pad(px,pz)>1 && !(pz>10 && px<road(pz))
        const l=mix(roadside?.41+.119*flick:t+(rand()-.5)*.081-(long&&rand()>.89?.20:0),.361+.129*flick,track)
        const tip=pigment(x,z,l+.067+flick*.062,cool)
        const root=pigment(x,z,l-.13,cool)
        const mid=pigment(x,z,l+.033,cool)
        const phase=h*(thin?1.29:.72+.36*rand())
        const y=h0-min(.06,.27*h)
        const n=m.vertex(px-wx,y,pz-wz,root,1,0,-phase)
        m.vertex(px+wx,y,pz+wz,root,1,0,phase)
        // Broad, slightly offset chisel tips; occasional thin curved bristles.
        const mx=px+dx*(thin?.243:.39),mz=pz+dz*.33,my=y+h*.59
        const taper=thin?.61:.84
        m.vertex(mx-wx*taper,my,mz-wz*taper,mid,1,.49,-phase)
        m.vertex(mx+wx*taper,my+h*.078,mz+wz*taper,mid,1,.55,phase)
        m.quad(n,n+1,n+2,n+3)
        const tx=px+dx,tz=pz+dz
        const shoulder=thin?.31:.18+.32*rand()
        const reach=thin?.605:.74
        const sx=px+dx*reach,sz=pz+dz*reach,sy=h0+(.82+.066*rand())*h
        m.vertex(sx-wx*shoulder,sy,sz-wz*shoulder,tip,1,.84,-phase)
        m.vertex(sx+wx*shoulder,sy+(rand()-.33)*.105*h,sz+wz*shoulder,tip,1,.87,phase)
        m.vertex(tx+wx*.22,h0+h,tz+wz*.22,tip,1,1,phase)
        m.quad(n+2,n+3,n+4,n+5)
        m.face(n+4,n+5,n+6)
      }
    }
    out.push(m.finish())
  }
  out.push(reeds(),swaths(),hillside())
  return out
}

// Low relief strokes following the hillside. Each is planted independently
// at both ends so the broken crests also read in silhouette.
function hillside(){
  const m=mesh(146000),rand=random(3614)
  for(let i=0;i<21200;i++){
    const a=(rand()-.5)*PI*2
    const r=24+rand()**1.61*85,x=r*sin(a),z=-r*cos(a)
    const lane=abs(x-road(z))
    const far=smooth(26,69,r),scale=.45+1.35*far
    const w=(.54+rand()*1.41)*scale
    if(z>6&&r<34)continue
    if(z>-37&&z<41&&lane<roadWidth(z)+w*.81)continue
    const h=(.075+rand()*.27)*(1.-.66*far)
    const sun=smooth(-6,-12,x)*smooth(-26,-37,z)*smooth(-59,-46,z)
    const centre=smooth(-6,1,x)*smooth(-27,-38,z)*smooth(-51,-40,z)
    const warm=smooth(21,31,z)*smooth(58,36,z)*smooth(5,12,x)
    const wave=.19*(noise(.16*x,.23*z)-.5)+.23*(noise(x*.32,z*.3)-.5)
    const shadow=smooth(-22,-28,z)*smooth(-37,-30,z)*smooth(7,1,abs(x+9))
    const value=.387+.47*sun+.24*warm-.134*centre-.15*shadow+wave+(rand()-.5)*.235
    const color=grassColor(value,.51-.62*warm+.21*centre)
    const step=(rand()-.47)*.21
    const offset=(.18+.36*rand())*(1.-far*.7)
    // Beyond the last crest individual raised edges would draw long,
    // narrow contour lines. Let the painted ground take over instead.
    const crest=Array.from({length:5},()=>.78+.29*rand())
    if(r>41&&noise(x*1.8,z*1.19)<smooth(41,53,r))continue
    let last
    for(let j=0;j<5;j++){
      const t=j*.5-1,dx=(cos(a)+step*sin(a))*w*t,dz=(sin(a)-step*cos(a))*w*t
      const U=x+dx,V=z+dz
      const size=h*crest[j]*(1-.23*t*t)
      const base=height(U,V)
      const k=m.vertex(U,base-.18,V,color,11)
      m.vertex(U+offset*cos(a),base+size,V+offset*sin(a),color,11)
      if(j)m.quad(last,last+1,k,k+1)
      last=k
    }
  }
  return m.finish()
}

// Overlapping, slant-cut groups of grass. The main stroke breaks into several
// loaded bristles at the end. Neighbouring strokes follow a contour together.
function swaths(){
  const m=mesh(164000),rand=random(907)
  function patch(x,z,span,depth,h,slope,root,tip,scale=1,angle=0,threshold=.61){
    const c=cos(angle),s=sin(angle)
    const count=Math.ceil(17*span/scale)
    for(let i=0;i<count;i++){
      const t=(i+.32*rand())/count-.5
      const px=x+span*t, pz=z+depth*t+.34*scale*(rand()-.5)
      if(grassMask(px,pz)<threshold)continue
      const rough=sin(17*t+x*2.4+z)*.044+sin(31*t+z)*.026
      const length=h*(1-.4*t*t+.184*(rand()-.45))+rough*scale
      const base=height(px,pz)-.017
      const reach=length*slope*(.093+rand()*.395)
      const hue=lerp(tip,root,.4*rand())
      const half=(.055+rand()*.068)*scale
      const phase=length*(.68+.18*rand())
      function stroke(offset,w,rise,bias,pigment){
        let last
        for(const [u,width,mark] of [[0,1,0],[.7,1,.23],[.91,.66,.79],[1,.16,1]]){
          const tr=reach*u*u+bias*u+offset
          const X=px+c*tr,Z=pz+s*tr,Y=base+rise*u
          const col=lerp(root,pigment,mark)
          const k=m.vertex(X-c*w*width,Y,Z-s*w*width,col,9,u,-phase)
          m.vertex(X+c*w*width,Y+w*width*.31,Z+s*w*width,col,9,u,phase)
          if(last!=null)m.quad(last,last+1,k,k+1)
          last=k
        }
      }
      stroke(0,half,length,half*(rand()-.44),hue)
      for(let j=0;j<3;j++){
        const drift=(rand()-.5)*2.6*half
        stroke(drift,half*(.11+.32*rand()),length+(.176*rand()-.081)*scale,
          (rand()-.47)*half*2.86,lerp(hue,tip,rand()))
      }
    }
  }
  const cool=[150,170,110],hay=[217,206,129],loam=[151,149,89],pale=[245,237,169]
  patch(1.69,-15.5,2.21,.49,.79,.93,cool,[211,220,152],1.72)
  patch(3.33,-14.37,2.23,-.19,.705,1.07,cool,[224,227,156],1.37)
  patch(4.94,-14.22,1.94,-.94,.68,.88,cool,[201,213,136],1.26)
  patch(3.95,-12.98,1.45,.05,.865,.82,[174,171,109],[244,227,159],1.23)
  patch(5.69,-12.11,1.57,.31,.781,.92,[135,143,86],pale,1.13)
  patch(3.29,-11.95,1.28,.43,.819,.81,[116,136,85],[172,189,115])
  patch(3.96,-8.41,1.21,-.54,.81,.67,[165,159,87],hay,.77)
  patch(4.76,-8.48,1.05,.23,.868,.81,loam,pale,.73)
  patch(5.49,-8.51,1.16,-.19,.902,.85,[131,128,75],pale,.66)
  patch(5.04,-8.11,1.28,.28,.86,.91,[131,136,83],[174,166,99],.69)
  patch(5.84,-7.97,1,.48,.878,.79,loam,pale,.81)
  patch(5.57,-7.5,.83,.33,.79,.73,[144,150,80],hay,.76)
  patch(4.11,-7.5,.98,.23,.674,.67,loam,[184,191,108],.86)
  patch(4.78,-7.63,.77,-.04,.917,.65,[153,156,95],[155,153,93],.74)
  patch(5.36,-7.61,.84,.12,.793,.84,[81,110,82],[138,141,88],.72)
  patch(5.8,-7.42,.71,.19,.827,.83,[161,162,92],[225,221,139],.82)
  patch(5.96,-7.84,.81,.22,.977,.74,[181,169,87],pale,.63)
  patch(4.19,-7.24,.91,.25,.811,.89,[170,164,88],[195,186,103],.72)
  patch(4.35,-8.03,.83,.12,.873,.87,[173,164,91],[224,210,129],.68)
  patch(5.07,-8.25,1.13,.12,.906,.71,[152,146,85],[235,227,156],.61)
  patch(5.49,-7.78,.95,.03,.943,.72,[124,133,82],[156,152,89],.55)
  patch(4.58,-7.44,.79,.0,.841,.74,[161,169,85],[193,196,111],.57)
  // Broad tufts break up the road silhouette at the far bend.
  patch(-9.66,-19,2.12,-.13,.69,1.57,[67,93,87],[102,132,99],1.62,-.61)
  patch(-10.9,-18.86,3.82,-.35,1.14,1.3,[118,138,91],[191,189,102],2,-.56)
  patch(-4.82,-20.04,1.69,-.52,.814,1.21,[59,92,87],[110,137,91],1.69,-.34)
  patch(-4.1,-21.04,2.62,-.4,.75,1.28,[97,130,86],[163,178,91],1.55,-.35)
  patch(-6.5,-15.05,1.37,1,.68,1.08,[58,85,81],[72,103,87],1.12,-.72)
  patch(-5.6,-13.64,1.57,1,.56,.93,[61,89,88],[102,119,65],1.17,-.6)
  patch(.74,-9.44,.94,.76,.691,.86,[54,84,76],[103,124,81],.88,-.46)
  patch(5.82,-7.21,.83,-.06,1.052,.78,[145,145,84],[211,204,128],.54)
  patch(5.19,-7.14,.82,.28,.941,.71,[85,110,83],[153,155,92],.58)
  patch(4.64,-7.03,.61,.29,.894,.77,[128,151,80],[185,190,101],.56)
  patch(6.22,-7.38,.79,-.02,1.117,.7,[170,163,90],pale,.49)
  patch(-9.77,-21.43,2.94,-1.23,1.19,1.77,[96,133,96],[182,190,112],2.12,-.73)
  patch(-10.81,-20.81,3.6,.19,1.17,1.73,[127,140,91],[186,187,116],2.25,-.67)
  patch(-5.59,-23.7,2.24,.82,1.1,2.22,[53,86,87],[89,118,99],2.24,-.46)
  patch(-4.1,-23.74,2.6,-.35,1.31,1.8,[89,112,81],[159,178,95],1.89,-.56)
  patch(-2.59,-16.74,2.36,.33,.83,.93,[114,134,81],[174,188,102],1.5,-.64)
  patch(-2.1,-14.45,1.4,1,.931,1.19,[62,95,85],[103,128,85],1.2,-.44)
  patch(-5.47,-12.2,1.48,.98,.594,1.27,[54,82,82],[79,98,78],.81,-.72)
  patch(-5.71,-11.51,1.83,.69,.72,.89,[89,97,63],[189,167,99],1.23,-.61)
  patch(-4.86,-10.51,.82,.74,.53,.89,[60,84,76],[108,120,68],.67,-.61)
  patch(1.89,-8.96,.77,.57,.598,.88,[62,93,79],[139,151,84],.69,-.71)
  patch(2.09,-8.33,.72,.24,.506,.81,[76,113,75],[180,185,92],.62,-.54)
  patch(2.89,-7.62,.87,.1,.611,.97,[70,92,76],[79,112,73],.71,-.47)
  patch(-5.85,-12.1,1.3,.9,.44,1.03,[48,73,72],[70,91,69],.87,-.61)
  patch(-5.9,-12.9,1.26,1,.62,1.27,[53,80,71],[88,107,64],1,-.66)
  patch(-.89,-11.12,.77,.89,.712,.71,[79,122,80],[179,187,92],.94,-.51)
  patch(-1.42,-12.43,1.03,.65,.805,.92,[105,127,75],[192,194,101],.95,-.37)
  patch(1.17,-10.06,.91,.64,.546,.97,[62,86,80],[106,128,82],.77,-.55)
  // Narrow sunlit clumps on the reverse bank. The roots sit just behind
  // the dark edge of the rut and are visible obliquely from the south.
  patch(3.78,15.65,.67,.43,.777,.82,[152,167,86],[233,226,139],.54)
  patch(3.66,15.16,.69,.25,.749,.88,[181,182,98],[228,223,139],.49)
  patch(3.02,14.52,.68,-.61,.5,.82,[70,106,78],[138,161,81],.72)
  patch(3.18,16.95,1.36,1.4,.708,.64,[91,115,71],[175,185,98],.58)
  patch(3.66,16.79,.48,.81,.59,.65,[48,76,75],[144,159,82],.63)
  patch(3.63,18.32,.63,1.32,.639,.91,[96,122,78],[191,204,100],.76)
  patch(6.97,14.63,.62,.76,.59,.79,[130,159,83],[216,225,115],.51)
  patch(7.51,14.11,1.22,-.26,.63,.79,[108,130,79],[204,213,116],.83)
  patch(7.58,15.29,1.35,1.7,.7,1.1,[56,86,71],[131,149,80],.68)
  patch(7.49,17.99,1.37,1.16,.65,1.12,[74,99,70],[188,202,106],.67)
  patch(8.72,15.66,1.87,.59,.749,.92,[88,118,71],[168,177,91],.77)
  patch(9.27,16.71,1.23,-.79,.599,.63,[141,139,81],[202,190,101],.73)
  // Shorter, close-set growth under the long leaves. Their shaded side
  // becomes visible as the high crown parts in the wind.
  patch(5.38,-7.01,.72,.12,1.089,.87,[105,115,78],[144,144,88],.48)
  patch(5.12,-6.87,.88,.24,1.039,.92,[94,111,79],[138,147,83],.41)
  patch(5.64,-6.97,.56,-.29,1.064,.59,[68,96,81],[124,126,81],.48)
  patch(5.97,-7.22,.44,-.11,1.218,.75,[102,105,69],[157,153,89],.43)
  patch(6.1,-7.09,.71,-.28,1.098,.67,[171,166,96],pale,.43)
  patch(4.51,-6.88,1.08,.16,.95,.64,[105,127,81],[182,182,101],.56)
  patch(4.92,-6.83,.91,.13,.94,.78,[69,104,78],[125,146,89],.61)
  patch(5.35,-6.81,.48,-.09,.969,.74,[61,87,82],[108,125,86],.52)
  patch(5.8,-6.74,.68,.21,1.023,.88,[121,135,83],[201,199,115],.45)
  patch(4.96,-12.74,1.07,.29,.856,1.49,[188,183,118],[237,227,167],.89)
  patch(5.46,-13.15,.46,.18,.882,1.62,[166,178,103],[209,214,133],.83)
  patch(5.97,-12.23,.95,.41,.83,1.14,[155,162,103],[192,199,131],.97)
  patch(3.26,14.46,1.1,.36,.46,.66,[57,92,85],[123,153,83],.73)
  patch(3.61,14.21,.71,.21,.663,.78,[63,91,73],[115,146,81],.58)
  patch(3.9,14.79,.53,.73,.652,.76,[73,98,70],[151,165,84],.61)
  patch(3.87,15.19,.72,-.26,.757,.62,[157,171,89],[227,223,137],.49)
  patch(3.71,15.77,.73,.14,.853,.89,[99,126,75],[189,196,111],.43)
  patch(4.06,15.87,.56,.84,.737,.78,[67,85,73],[123,144,83],.41)
  patch(3.9,14.41,.74,-.6,.781,.89,[53,86,83],[99,128,74],.62)
  patch(3.82,14.11,.74,.22,.692,.73,[78,105,82],[126,141,76],.46)
  patch(3.93,14.5,.71,.53,.681,1.12,[64,90,78],[93,123,78],.59)
  patch(3.71,14.9,.54,.81,.804,1.04,[111,146,87],[180,196,106],.78)
  patch(3.85,15.8,.44,.61,.875,.71,[144,169,86],[197,207,109],.37)
  patch(3.84,16.7,.32,1.03,.913,.64,[105,139,81],[208,221,124],.33)
  patch(6.03,-7.17,.85,-.32,1.124,.7,[161,159,96],pale,.44)
  patch(5.56,-7.09,.4,-.11,1.068,.93,[128,120,78],[169,157,98],.44)
  patch(5.12,-6.91,.6,.23,1.067,.77,[115,131,80],[147,142,83],.45)
  patch(4.13,-6.91,.92,.21,.978,.82,[154,158,85],[204,206,118],.53)
  patch(4.76,-6.74,.76,-.06,.907,.71,[106,127,83],[176,175,98],.42)
  patch(5.64,-6.81,.67,.18,.938,.96,[55,83,77],[103,126,83],.36)
  patch(6.1,-6.94,.81,.21,1.129,.93,[165,163,94],[238,231,161],.53)
  patch(6.3,-6.84,.6,.18,.913,.66,[63,92,82],[116,133,83],.48)
  patch(3.92,15.08,.34,1.19,.808,.73,[143,158,84],[228,222,134],.43)
  patch(3.98,15.47,.34,.74,.865,.76,[122,151,86],[212,216,117],.49)
  patch(3.96,14.65,.44,.34,.667,1.46,[58,88,72],[89,119,79],.54)
  patch(3.84,14.58,.63,.47,.692,1.24,[51,79,80],[96,121,76],.56)
  patch(3.75,14.15,.81,-.75,.724,1.27,[52,77,78],[117,139,77],.51)
  patch(5.08,-6.62,.65,.16,1.068,1.07,[83,111,79],[155,152,91],.41)
  patch(5.39,-6.73,.59,.12,1.075,.79,[82,97,73],[135,134,75],.46)
  patch(5.72,-6.63,.66,.23,1.05,1.17,[116,128,76],[176,172,92],.49)
  patch(5.91,-6.65,.58,.21,1.055,1.14,[141,147,82],[188,193,101],.43)
  patch(5.985,-7.06,.53,.1,1.212,1.37,[158,151,86],[231,224,152],.46)
  patch(6.13,-7.13,.46,-.13,1.244,.82,[145,135,76],[239,235,165],.41)
  patch(4.88,-6.8,.47,-.08,1.06,1.16,[141,143,78],[177,169,92],.42)
  patch(4.35,-6.63,.72,-.2,1.006,.93,[144,149,80],[184,185,104],.45)
  patch(4.71,-6.52,.79,-.09,.961,.82,[119,132,75],[182,183,98],.49)
  patch(3.42,-9.91,.99,.03,.947,1.38,[126,143,84],[170,184,111],.69)
  patch(3.06,-9.38,.94,-.13,1.112,1.96,[142,163,100],[199,213,138],.67)
  patch(3.18,-9.21,1.11,.12,1.069,1.24,[131,153,95],[169,187,115],.61)
  patch(3.57,-9.58,.87,.03,.989,1.27,[136,158,100],[163,180,107],.62)
  patch(3.61,-9.03,.94,.17,.858,.94,[145,147,83],[173,171,94],.61)
  // Broad diagonals on both sides of the stop. The third camera sees
  // these same strokes edge-on at the left margin of the lane.
  const deep=[54,82,78],fern=[113,139,83],grass=[174,186,98],seed=[224,220,135]
  patch(-5.33,4.1,2.8,-.94,.72,1.41,grass,seed,1.34,-.51)
  patch(-5.18,4.87,2.73,-.71,.7,1.05,[184,185,93],[218,215,129],1.42,-.58)
  patch(-4.51,4.38,1.46,.48,.72,1.23,[157,166,84],seed,1.1,-.68)
  patch(-3.39,3.91,2.12,.54,.67,1.06,fern,[196,201,113],1.03,-.62)
  patch(-2.25,4.62,1.97,-.26,.85,.94,grass,[224,221,132],1.21,-.56)
  patch(-2.8,2.14,2.5,-1.41,.641,1.17,[99,121,76],[191,192,93],1.02,-.73)
  patch(-3.18,1.13,1.66,.93,.73,1.06,[97,121,78],[180,170,95],1.16,-.65)
  patch(-6.52,.96,1.72,-.55,.65,1.17,[91,110,72],[174,177,92],1.03,-.52)
  patch(-5.73,.7,1.65,.41,.72,1.36,[102,118,72],[177,170,85],1.08,-.54)
  patch(-5.83,-.52,2.86,.83,.636,1.4,deep,[152,163,84],1.25,-.26)
  patch(-7.68,-.36,2.64,.45,.81,1.22,deep,[126,144,81],1.01,-.47)
  patch(-6.26,-2.26,2.3,.83,.676,1.42,[68,100,80],[196,196,109],1.42,-.43)
  patch(-5.15,-2.87,1.49,.87,.68,1.16,[123,147,89],[202,207,122],1.28,-.77)
  patch(-3.16,-1.88,2.3,.27,.649,1.01,[78,106,76],[168,166,85],1.01,-.52)
  patch(-7.45,-4.72,3.49,-.43,.86,1.52,[113,134,83],[203,199,106],1.63,-.55)
  patch(-9.48,-7.15,3.39,.52,.881,1.28,[87,109,77],[217,210,136],1.81,-.73)
  patch(-8.08,-8.31,3.07,1.12,.721,1.65,[73,105,83],[142,153,96],1.53,-.21)
  patch(-10.23,-10.37,3.61,1.43,.75,1.85,[125,143,83],[209,193,113],1.92,-.49)
  patch(9.81,-9.97,4.25,-.47,.892,1.35,[96,119,78],seed,1.79,-.51)
  patch(11.17,-10.72,3.16,.93,.83,1.53,[122,139,84],[203,204,124],1.8,-.42)
  patch(11.21,-8.27,2.8,-1.25,.781,1.28,deep,[142,148,91],1.35,-.72)
  patch(8.51,-6.43,3.61,.69,.85,1.15,[110,139,81],[224,222,144],1.53,-.82)
  patch(7.62,-4.7,2.32,-.53,.92,1.31,[84,102,78],hay,1.39,-.99)
  patch(8.26,-3.37,2.7,-.78,.706,1.14,deep,[178,170,89],1.22,-.84)
  patch(7.93,-2.65,2.41,.97,.83,1.21,[110,140,83],[204,196,103],1.22,-.57)
  patch(8.41,-1.57,2.01,.93,.78,1.19,deep,[94,119,80],1.09,-.38)
  patch(7.41,-1.68,1.64,.67,.783,1.18,fern,[205,197,115],1.12,-.79)
  patch(6.75,-.72,1.46,-.82,.728,1.31,[140,155,81],[189,188,102],1.16,-.72)
  patch(-.16,2.54,1.18,-.51,.63,.79,[87,110,73],[172,179,89],.83,-.51)
  patch(.73,2.06,1.03,.33,.593,.77,deep,[110,128,75],.71,-.43)
  // A thin shadowed fringe crosses the lip of the reverse-facing rut.
  patch(3.99,14.57,.52,.31,.677,1.33,deep,[75,109,79],.47,.51,.09)
  patch(3.94,14.95,.27,.57,.779,.68,[129,152,88],[231,225,145],.38,-.6,.26)
  patch(3.93,14.42,.52,-.16,.757,1.11,[64,87,72],[112,134,76],.5,.45,.08)
  patch(4.03,15.43,.35,.55,.635,1.28,[54,76,75],[83,109,78],.51,.53,.15)
  patch(4.09,15.26,.33,.53,.55,1.54,[58,82,75],[73,101,79],.44,.28,.065)
  patch(3.85,14.63,.43,.28,.808,1.18,[139,150,85],[218,216,124],.56,-.28,.3)
  // High green shelf behind the golden crest, then a hollow under its lip.
  patch(3.62,-9.35,1.52,.11,1.104,1.33,[134,155,95],[175,191,119],.57)
  patch(3.79,-9.17,1.35,-.13,1.047,1.19,[124,149,91],[155,174,106],.55)
  patch(3.96,-9.01,1.16,.1,.974,1.41,[150,152,88],[159,173,105],.48)
  patch(5.96,-6.88,.59,-.24,1.252,1.14,[87,97,67],[126,126,81],.41)
  patch(6.13,-6.91,.42,.04,1.249,.86,[61,78,72],[87,94,63],.38)
  patch(5.96,-6.77,.53,.22,1.14,.97,[136,135,73],[210,201,119],.51)
  patch(6.145,-6.62,.5,.11,1.17,.79,[147,144,84],[243,234,156],.41)
  patch(5.51,-6.68,.77,.22,1.031,.88,[59,87,76],[103,120,78],.46)
  patch(5.21,-6.63,.54,.11,1.024,.78,[82,108,76],[137,144,86],.34)
  patch(5.82,-6.54,.69,-.13,1.022,1.12,[125,147,77],[187,191,102],.36)
  patch(4.7,-6.52,.82,.13,.959,.83,[128,142,76],[185,185,112],.46)
  patch(4.11,14.29,.66,.29,.702,.82,[55,82,77],[92,118,80],.37,.53,.04)
  patch(4.12,14.23,.58,.11,.622,1.08,[53,86,79],[80,115,82],.55,.4,.01)
  patch(4.19,14.75,.27,.47,.624,1.22,[53,79,72],[74,98,71],.41,.74,.04)
  patch(3.85,14.46,.52,.11,.87,.84,[165,178,92],[232,229,141],.42,-.33,.28)
  patch(3.93,14.17,.52,.11,.73,1.13,[72,99,73],[123,147,80],.41,.35,.25)
  patch(5.386,-6.88,.42,.19,1.163,.76,[119,124,69],[163,150,83],.34)
  patch(5.665,-6.77,.38,.17,1.041,1.01,[66,93,72],[113,122,74],.51)
  patch(5.893,-6.46,.62,-.37,1.028,.95,[133,143,77],[185,188,97],.38)
  patch(6.216,-6.55,.44,-.21,1.19,.71,[163,155,82],[243,236,163],.36)
  patch(6.29,-6.43,.34,.21,1.099,.81,[65,89,76],[126,142,84],.49)
  patch(4.27,-6.56,.68,.12,.951,.79,[111,127,77],[162,159,81],.46)
  patch(5.51,-6.36,.53,.06,1.009,.74,[56,90,80],[99,124,80],.37)
  patch(5.23,-6.49,.55,.14,.953,.94,[49,90,79],[95,126,78],.39)
  patch(4.626,-6.28,.63,.23,.995,.82,[108,130,77],[171,173,90],.41)
  patch(5.967,-6.47,.7,-.11,1.114,1.32,[112,124,81],[208,200,116],.39)
  patch(6.187,-6.36,.73,.05,1.01,.89,[56,84,79],[113,138,78],.41)
  patch(4.79,-6.49,.56,.23,1.128,1.14,[119,119,71],[164,153,84],.51)
  patch(4.97,-6.44,.53,.13,1.045,1.07,[103,120,69],[154,145,86],.37)
  patch(4.92,-6.25,.86,.02,1.063,.93,[139,154,77],[201,195,104],.39)
  patch(5.516,-7.07,.68,.08,1.209,.73,[149,143,82],[230,222,143],.42)
  patch(5.63,-7.08,.41,.08,1.248,.59,[144,135,77],[233,226,151],.31)
  patch(5.78,-7.06,.55,.13,1.256,.73,[142,134,78],[228,225,144],.34)
  patch(5.99,-6.88,.51,-.1,1.193,.71,[133,134,75],[205,198,115],.35)
  patch(5.814,-6.93,.44,.06,1.293,.64,[188,171,95],[235,228,154],.39)
  patch(5.468,-6.75,.52,.08,1.192,.68,[126,124,70],[178,167,93],.34)
  patch(6.06,-6.74,.38,.05,1.148,.93,[115,121,74],[177,171,91],.37)
  patch(6.207,-6.43,.37,.15,1.212,.78,[169,168,100],[236,231,152],.38)
  patch(4.567,-6.34,.48,-.03,1.037,1.09,[133,147,80],[174,173,95],.44)
  patch(4.783,-6.21,.51,.09,1.04,.65,[148,161,82],[181,185,98],.41)
  // A shaded shelf just below the foxtails. Its broad, low strokes
  // occlude the long stems and leave the far row silhouetted in sunlight.
  patch(5.394,-6.108,.69,.03,1.112,1.04,[102,110,77],[153,146,84],.51)
  patch(5.462,-6.077,.54,.12,1.087,1.36,[91,106,75],[137,134,76],.47)
  patch(5.681,-6.012,.38,.17,1.092,.84,[72,100,79],[118,122,75],.39)
  patch(5.536,-5.982,.41,.1,1.064,.98,[81,108,76],[128,131,79],.49)
  patch(5.018,-5.926,.71,-.16,1.035,.77,[129,145,76],[188,185,90],.43)
  patch(5.923,-6.134,.47,.13,1.086,1.36,[130,131,74],[194,185,108],.39)
  patch(6.142,-6.037,.47,-.24,1.137,1.17,[177,169,95],[233,229,154],.45)
  patch(6.235,-6.198,.43,.14,1.139,.51,[168,164,98],[238,234,165],.46)
  patch(6.345,-5.891,.46,.02,.997,1.49,[65,87,74],[144,149,91],.34)
  patch(4.021,-9.923,.68,.15,1.096,1.25,[133,158,98],[176,190,111],.66)
  patch(5.81,-9.566,.83,.03,1.06,1.07,[116,141,86],[171,184,104],.65)
  patch(6.304,-9.812,.88,-.07,1.064,.95,[75,114,90],[129,157,97],.52)
  patch(6.006,-5.808,.38,-.08,1.067,1.33,[114,129,72],[168,165,94],.38)
  patch(6.203,-5.788,.32,.14,1.034,.82,[63,88,75],[116,131,78],.36)
  patch(5.929,-5.856,.25,.08,1.054,1.56,[134,136,80],[208,199,119],.35)
  patch(5.323,-5.912,.32,.03,1.114,1.25,[115,126,72],[146,144,84],.51)
  patch(5.038,-6.115,.42,.11,1.162,.9,[135,132,72],[212,206,115],.48)
  // The low edge of the bank lies almost flat in the gust. These short
  // leaves have a broad end and an angled cut across the blade.
  const dart=random(242)
  function dash(x,z,y,spread,count,run,root,ink){
    for(let i=0;i<count;i++){
      const v=(i+.73*dart())/count-.5
      const X=x+spread*v,Z=z+v*.045+dart()*.055
      const Y=y+.068*(1.34*dart()-.69+v*.47-1.39*v*v)
      const dx=run*(.21+dart()*.39),dy=.112+dart()*.077
      const w=.018+dart()*.021
      const lean=.09+.16*max(0,5.68-X)
      const base=height(X-dx-.425*lean-.264,Z-.425)-.032
      const tip=lerp(ink,root,dart()*.35)
      const strength=.42+.45*dart()
      let last
      for(const [u,wide,along,high,paint] of [
        [0,1.3,0,base,.02],[.67,.87,.0,Y-dy*1.61,.2],[.8,1.02,.16,Y-dy,.6],
        [.901,.89,.48,Y-.49*dy,.93],[.967,.58,.84,Y-.126*dy,.985],[1,.12,1,Y,1]
      ]){
        const ww=w*wide,layer=Z-.425*(1-along)**4
        const a=X-dx*(1-along)-(Z-layer)*lean-.33*max(0,.8-u)
        const c=lerp(root,tip,paint)
        const left=m.vertex(a-ww*.7,high+.6*ww,layer,c,9,u,-strength)
        m.vertex(a+ww*.7,high-.6*ww,layer,lerp(c,tip,.16),9,u,strength)
        if(last!==undefined)m.quad(last,last+1,left,left+1)
        last=left
      }
    }
  }
  dash(5.384,-6.061,1.424,.67,19,.28,[119,127,74],[163,151,78])
  dash(5.694,-6.014,1.465,.49,16,.33,[96,107,72],[145,137,74])
  dash(5.85,-5.922,1.433,.36,13,.225,[77,98,80],[113,120,78])
  dash(5.364,-5.786,1.316,.61,19,.27,[133,142,73],[183,180,94])
  dash(5.117,-5.747,1.329,.39,13,.23,[126,142,76],[174,177,93])
  dash(5.623,-5.754,1.295,.44,9,.215,[76,99,73],[142,145,80])
  dash(6.112,-5.907,1.436,.395,12,.344,[123,131,75],[178,171,91])
  dash(6.228,-5.983,1.415,.27,9,.29,[141,138,73],[201,189,112])
  dash(6.384,-5.942,1.492,.36,11,.23,[182,172,93],[237,230,150])
  dash(6.377,-5.689,1.342,.32,8,.174,[52,88,79],[116,119,77])
  dash(6.313,-5.81,1.411,.191,6,.17,[154,150,82],[203,199,115])
  dash(5.415,-5.89,1.336,.261,7,.24,[120,131,81],[147,149,83])
  return m.finish()
}

// Foxtails rise above the cut grass in small sheaves. Each ribbon follows a
// quadratic arc and starts vertically. The Sun catches a few of the finer
// edges at the back of each sheaf. All distances here are in metres.
function reeds(){
  const m=mesh(148000),rand=random(152)
  const charcoal=[72,80,69],reed=[104,103,65],honey=[211,198,122],ivory=[244,234,165]
  function blade(x,z,h,reach,droop,width,colour,curve=.08,azimuth=0,flex=1){
    const y=height(x,z)-.022
    const c=cos(azimuth),s=sin(azimuth)
    const length=flex*h*(.86+.23*rand())
    const edge=.3+.55*rand()
    let last
    for(let i=0;i<=9;i++){
      const t=i/9
      const a=reach*t*(curve+(1-curve)*t)
      const X=x+c*a,Z=z+s*a,Y=y+h*t*(1+droop*(1-t))
      // Offset both edges along the normal of the parabola. A horizontal
      // offset alone would collapse the ribbon as it bends over at the top.
      const ax=reach*(curve+2*(1-curve)*t),ay=h*(1+droop*(1-2*t))
      const inv=1/max(.0001,hypot(ax,ay))
      const w=width*(.47+.46*sin(t*PI))*(1-t*t)*inv
      const wx=c*ay*w,wy=-ax*w,wz=s*ay*w
      const col=lerp(colour,[248,235,177],.09*edge*t)
      const k=m.vertex(X-wx,Y-wy,Z-wz,col,8,t,-length)
      m.vertex(X+wx,Y+wy,Z+wz,col,8,t,length)
      if(i)m.quad(last,last+1,k,k+1)
      last=k
    }
  }
  function fan(x,z,h,reach,count,tint,w,spread=.19,azimuth=0){
    for(let i=0;i<count;i++){
      const t=rand()-.5
      const color=lerp(tint,rand()>.45?ivory:charcoal,.19*rand())
      blade(x+t*spread,z+(rand()-.5)*.094,h*(.73+.31*rand()),
        reach*(.89+t*.96),.42+.41*rand(),w*(.46+.79*rand()),color,
        .03+.36*rand(),azimuth+.41*(rand()-.5))
    }
  }
  // Layered diagonals on the sunny crest beside the utility pole.
  fan(5.26,-8.97,1.142,.54,7,[170,161,91],.007,.072)
  blade(5.24,-8.94,1.151,.58,.88,.005,honey)
  for(let j=0;j<6;j++){
    const u=j/5
    blade(5.258+u*.056,-8.98,1.133-.079*u+.042*sin(15*u),.47+.169*u+.023*sin(7*u),.95-u*.23,.007+.003*cos(12*u),lerp(honey,ivory,u*.53),.19+.17*cos(13*u))
  }
  fan(5.72,-9.12,1.04,.54,5,reed,.009)
  fan(5.91,-8.96,1.11,.68,9,reed,.009)
  fan(6.22,-9.35,1.12,.61,8,honey,.012)
  fan(6.13,-9.23,1.03,-.44,4,reed,.006)
  blade(5.09,-8.75,.94,-.56,1.14,.006,ivory)
  fan(5.34,-8.99,1.098,.462,6,[147,144,76],.006,.15)
  fan(5.67,-8.04,1.27,.47,8,[112,114,71],.009,.23)
  fan(5.34,-8.22,1.11,.81,9,[243,231,160],.006,.18)
  fan(5.59,-8.42,1.2,.78,7,[74,87,70],.006,.15)
  fan(5.86,-8.4,1.23,.68,10,[119,113,65],.009,.21)
  blade(5.22,-8.39,1.032,-.474,1.18,.007,ivory)
  fan(5.91,-7.95,1.32,.52,13,[99,98,58],.008,.15)
  fan(5.87,-7.95,1.25,-.115,5,[140,129,75],.006,.09)
  fan(5.82,-7.76,1.23,.59,8,[236,228,162],.008,.16)
  fan(5.27,-7.81,1.14,.5,7,[124,127,73],.008,.23)
  fan(4.37,-7.75,.922,.46,7,[229,210,126],.005,.23)
  blade(4.12,-7.71,.923,.81,.83,.007,ivory)
  blade(5.84,-8.49,1.235,.82,.92,.007,ivory)
  blade(4.87,-8.77,.96,-.43,1.29,.005,honey)
  blade(4.16,-7.99,.86,.66,.85,.006,ivory)
  blade(5.79,-8.83,1.21,.88,.61,.006,ivory)
  blade(6.14,-7.6,1.39,-.25,1.17,.004,[111,111,70])
  fan(6.07,-7.58,1.35,.46,13,reed,.01,.15)
  fan(6.02,-7.54,1.28,-.108,6,[115,111,64],.007,.09)
  fan(6.17,-7.7,1.294,.63,9,charcoal,.011,.145)
  fan(5.43,-7.94,1.18,.68,8,[107,109,70],.006,.063)
  fan(5.64,-8.55,1.148,.34,6,[134,128,68],.007,.073)
  blade(5.905,-7.55,1.392,.67,.41,.007,ivory)
  blade(5.87,-7.41,1.397,.66,.62,.005,ivory)
  blade(5.24,-7.92,1.254,-.322,1.19,.005,ivory)
  blade(4.53,-7.18,1.142,.76,.72,.005,ivory)
  fan(-5.92,-12.32,.95,.77,11,charcoal,.014,.27,-.74)
  fan(-6.06,-12.24,.97,-.55,9,[72,90,72],.011,.22,-.42)
  fan(-5.82,-12.21,.96,.81,11,honey,.012,.18,-.89)
  fan(-5.72,-12.33,.87,.69,18,charcoal,.018,.38,-.78)
  fan(-5.91,-12.13,1.06,.93,9,[82,98,71],.006,.43,-.54)
  fan(.05,-11.36,.99,.73,9,[60,86,73],.01,.25,-.4)
  fan(3.69,16.49,.806,-.43,12,[230,228,123],.008,.18)
  fan(3.81,16.45,.915,.14,13,[213,215,119],.009,.16)
  fan(3.91,16.34,.882,-.51,5,[57,84,69],.006,.09)
  fan(7.32,14.93,.809,.34,16,[213,215,117],.006,.22)
  fan(7.61,15.65,.923,.62,9,charcoal,.006,.34)
  fan(7.48,15.71,.862,.57,12,[204,208,117],.006,.21)
  for(let i=0;i<90;i++){
    const x=2+5.6*rand(),z=-7.25-5.2*rand()
    const h=(.43+.38*rand())*(x<3.15?.82:1)
    const tint=rand()<.32?reed:rand()>.48?honey:ivory
    fan(x,z,h,h*(rand()>.93?-.62:1.13),2+floor(rand()*4),tint,.004+rand()*.009)
  }
  // Tufts on the banks seen in the reverse direction and at the stop.
  for(let i=0;i<335;i++){
    const z=12+rand()*14,x=road(z)+(rand()<.75?-1:1)*(1.64+rand()*4)
    const tip=rand()
    const h=(.38+.61*rand())*(x>road(z)?.56:.94)
    const color=tip<.24?charcoal:tip<.53?[99,122,76]:[212,216,125]
    fan(x,z,h,h*(rand()>.75?-.8:.88),3+floor(rand()*5),color,.004+rand()*.01)
  }
  for(let i=0;i<298;i++){
    const x=-6+rand()*9,z=rand()*7-4.5
    if(grassMask(x,z)<.77)continue
    const l=light(x,z),h=(.31+rand()*.32)*(x>1.23?.72:1)
    const color=grassColor(l+(rand()-.33)*.4,.13)
    fan(x,z,h,h*(rand()>.88?-.61:.76),4+floor(rand()*6),color,.005+rand()*.01,.13,rand()*.91-.26)
  }
  fan(5.91,-7.24,1.366,.43,8,[125,120,66],.007,.092)
  fan(5.99,-7.29,1.38,-.202,7,[131,121,68],.007,.11)
  fan(5.77,-7.43,1.284,.47,6,ivory,.008,.086)
  fan(6.22,-7.23,1.313,.36,10,charcoal,.011,.137)
  fan(5.51,-7.38,1.192,.657,11,[131,123,75],.006,.18)
  fan(5.03,-7.12,1.16,.563,7,[158,150,81],.006,.14)
  fan(5.52,-7.45,1.232,.47,7,ivory,.005,.16)
  blade(5.89,-7.31,1.286,-.29,1.13,.005,ivory)
  blade(6.056,-7.25,1.434,.42,.42,.006,reed)
  blade(5.81,-7.17,1.276,.594,.77,.006,ivory)
  blade(4.02,-7.62,.993,.618,.89,.005,ivory)
  fan(3.9,15.79,.985,.31,9,[211,219,125],.007,.21)
  fan(3.86,15.92,.916,-.41,9,[218,223,132],.008,.15)
  fan(3.73,15.72,1.057,-.32,6,charcoal,.007,.19)
  fan(3.47,14.9,.78,.29,11,[115,137,79],.007,.21)
  fan(3.32,14.69,.813,.47,9,[69,92,75],.007,.17)
  fan(1.79,-.137,.535,.116,6,[206,214,107],.007,.12)
  fan(1.97,-.072,.422,-.147,6,[197,204,106],.009,.08)
  fan(2.09,.015,.284,.227,4,[75,101,71],.012,.055)
  fan(1.976,.358,.178,-.112,6,[65,98,77],.009,.054)
  fan(1.985,.321,.196,.056,5,[68,96,77],.006,.07)
  fan(5.81,-7.21,1.266,.61,9,ivory,.007,.11)
  fan(5.88,-7.09,1.323,.44,11,[139,128,75],.006,.135)
  fan(5.82,-7.24,1.318,.37,7,[92,100,72],.01,.09)
  blade(5.303,-8.78,1.142,.493,.89,.008,reed,-.13)
  blade(5.338,-8.78,1.293,.628,.793,.005,honey,-.1)
  blade(5.295,-7.85,1.237,-.31,1.36,.0037,honey)
  blade(4.929,-7.01,1.118,.414,1.06,.006,reed)
  blade(4.247,-7.25,.989,.94,.99,.005,ivory)
  blade(4.178,-7.05,.948,.85,1.12,.004,ivory)
  // Stray seed heads cross the darker spaces between denser sheaves.
  blade(5.28,-8.91,1.243,.84,.94,.004,[156,153,94])
  blade(5.36,-8.92,1.124,.675,.5,.005,honey,.12)
  blade(5.47,-8.98,1.178,.642,.71,.006,honey,.22)
  blade(5.37,-8.96,1.185,.708,.73,.007,[164,153,87],.31)
  blade(5.284,-7.03,1.23,-.342,1.1,.0035,honey,.025)
  fan(5.335,-7.02,1.22,.32,9,[118,112,74],.007,.12)
  fan(5.4,-7.03,1.266,.55,5,[147,134,79],.005,.12)
  fan(5.88,-7.12,1.316,.54,9,ivory,.007,.15)
  fan(6.15,-7.29,1.412,.597,17,[72,87,70],.01,.11)
  fan(6.135,-7.09,1.341,.45,13,[103,105,64],.01,.11)
  fan(6.053,-7.05,1.414,.397,9,ivory,.007,.143)
  fan(5.86,-6.87,1.31,.407,10,[129,125,72],.008,.14)
  fan(5.92,-6.99,1.305,.576,8,[100,106,67],.006,.14)
  fan(5.874,-7.23,1.396,.416,6,[132,128,75],.004,.11)
  blade(5.99,-7.18,1.471,.474,.38,.004,[79,96,68])
  blade(6.119,-7.18,1.471,.35,.56,.006,ivory)
  blade(5.746,-6.98,1.289,.714,.98,.005,[122,125,68])
  blade(5.713,-6.92,1.278,.612,.82,.006,ivory)
  blade(5.602,-7.22,1.148,.937,.91,.006,ivory)
  blade(5.646,-7.04,1.166,.865,.88,.005,[110,108,64])
  blade(5.34,-7.03,1.2,.57,.85,.008,[108,105,70])
  blade(4.49,-6.6,.992,.462,.96,.006,ivory)
  blade(4.34,-6.71,1.054,.68,.91,.006,ivory)
  blade(4.29,-6.61,1.063,.947,.88,.004,reed)
  fan(4.45,-6.8,1.19,.44,6,[168,156,83],.008,.18)
  fan(4.66,-6.97,1.24,.445,10,[229,212,128],.008,.19)
  fan(3.69,14.6,.834,.38,14,[46,79,77],.01,.18)
  fan(3.56,14.23,.89,.39,11,[69,105,71],.01,.22)
  blade(5.414,-8.24,1.263,.505,1.06,.005,[131,127,73],-.32)
  blade(5.43,-8.26,1.247,.519,1.07,.004,honey,-.41)
  blade(5.966,-6.87,1.456,.508,1.04,.005,[84,92,70],-.04)
  blade(6.111,-6.88,1.429,-.21,1.04,.004,[99,101,64])
  for(let i=0;i<29;i++){
    const x=5.71+.36*rand(),z=-6.66-.31*rand(),h=1.146+.152*rand()
    const ink=i%4===0?charcoal:i%3===0?reed:i%2?ivory:honey
    blade(x,z,h,.232+.555*rand(),.98+.223*rand(),.003+.004*rand(),ink,.21*rand())
  }
  for(let i=0;i<13;i++){
    const ink=i%4?ivory:[145,143,83]
    blade(5.28+.55*rand(),-6.63-rand()*.25,1.133+.074*rand(),.637+.13*rand(),1.04+rand()*.23,.0033,ink,.061)
  }
  for(let i=0;i<19;i++){
    const x=3.77+rand()*.28,z=14.03+rand()*.39
    blade(x,z,.635+.225*rand(),.22+.349*rand(),.66+.31*rand(),.006,[63,90,76])
  }
  for(let i=0;i<18;i++){
    const x=4.45+.21*rand(),z=-6.38-.47*rand()
    blade(x,z,.87+.15*rand(),.274+rand()*.46,1+rand()*.21,.004,i%3?ivory:[107,109,71])
  }
  // The seed-bearing ends are heavier than the stalk. Let one narrow
  // stem support the fan, with a different curl and lag in each awn.
  function spike(z,foot,start,control,end,width,tint,flex,stalk=.0024,paleStem=false){
    const [sx,sy]=start,[bx,by]=control,[ex,ey]=end
    const base=height(foot,z)-.016
    let last
    function knot(x,y,w,dx,dy,u){
      const ear=paleStem?smooth(.76,.82,u):1
      const r=w*(.35+.65*ear)/hypot(dx,dy)
      const c=lerp(lerp([192,182,111],tint,ear),[189,172,94],.31*u**6)
      const sides=lerp(c,[187,179,104],.19)
      const a=m.vertex(x-r*dy,y+r*dx,z,c,8,u,-.60*flex)
      m.vertex(x+r*dy,y-r*dx,z,sides,8,u,.60*flex)
      if(last!==undefined)m.quad(last,last+1,a,a+1)
      last=a
    }
    for(let j=0;j<5;j++){
      const t=j/5
      knot(mix(foot,sx,t),mix(base,sy,t),stalk,sx-foot,sy-base,.78*t)
    }
    for(let j=0;j<=14;j++){
      const t=j/14,v=1-t
      const w=(stalk*v+width*sin(t*PI)**1.09)*(1-t*.67)
      knot(sx*v*v+2*t*v*bx+t*t*ex,sy*v*v+2*t*v*by+t*t*ey,w,
           mix(bx-sx,ex-bx,t),mix(by-sy,ey-by,t),.78+.22*t)
    }
  }
  const awn=(z,foot,start,control,end,width,tint,flex,stalk)=>
    spike(z,foot,start,control,end,width,tint,flex,stalk,true)
  spike(-7.182,5.543,[5.599,1.376],[5.636,1.652],[5.917,1.752],.0011,[41,52,54],.68,.0048)
  awn(-7.31,5.392,[5.638,1.541],[5.658,1.62],[5.886,1.74],.0035,[94,96,74],.82,.0013)
  awn(-7.33,5.417,[5.646,1.532],[5.707,1.648],[5.828,1.746],.006,[77,83,66],.68)
  awn(-7.30,5.388,[5.657,1.543],[5.76,1.69],[6.053,1.857],.0024,[110,111,67],.84)
  awn(-7.34,5.36,[5.66,1.52],[5.788,1.642],[5.866,1.679],.009,[82,86,66],.65)
  awn(-7.308,5.451,[5.687,1.501],[5.759,1.585],[5.912,1.69],.0105,[72,84,64],.71,.0017)
  awn(-7.27,5.487,[5.713,1.494],[5.765,1.548],[5.841,1.601],.011,[91,96,62],.78)
  awn(-7.29,5.39,[5.664,1.509],[5.683,1.598],[5.854,1.701],.0023,[77,87,70],.55)
  awn(-7.36,5.399,[5.669,1.514],[5.773,1.629],[5.882,1.693],.0031,[110,103,70],.88)
  awn(-7.33,5.705,[5.927,1.461],[5.974,1.515],[5.996,1.652],.0116,[53,69,66],.48)
  awn(-7.288,5.73,[5.922,1.451],[5.96,1.495],[5.966,1.588],.0089,[52,68,64],.52)
  spike(-7.1,6.26,[6.232,1.312],[6.246,1.514],[5.988,1.658],.001,[111,106,68],.53)
  spike(-6.81,5.601,[5.439,1.436],[5.344,1.566],[5.16,1.555],.0013,honey,.56)
  spike(-6.7,5.4,[5.673,1.417],[5.759,1.473],[5.908,1.493],.0018,ivory,.54)
  blade(5.86,-6.77,1.204,.483,1.16,.004,ivory)
  blade(5.498,-6.69,1.245,.485,1.26,.004,ivory)
  blade(5.366,-6.81,1.272,.378,1.26,.004,reed)
  blade(5.523,-6.84,1.301,.401,1.12,.004,ivory)
  fan(5.916,-6.87,1.319,.439,7,[211,208,138],.008,.11)
  fan(5.958,-6.81,1.308,.455,8,[115,112,71],.006,.146)
  blade(6.187,-6.85,1.385,-.269,1.18,.004,[88,94,67])
  blade(6.221,-6.94,1.351,-.292,1.27,.004,[121,121,71])
  blade(5.963,-6.81,1.379,.401,.81,.004,ivory)
  blade(6.062,-6.89,1.367,.361,.894,.006,[85,90,66])
  blade(5.13,-6.83,1.36,.267,1.22,.0034,ivory)
  awn(-7.22,5.69,[5.689,1.517],[5.703,1.613],[5.806,1.777],.004,[78,89,63],.63,.0017)
  awn(-7.31,5.92,[5.924,1.461],[5.921,1.505],[5.946,1.609],.005,[79,93,68],.54,.0016)
  spike(-6.51,5.395,[5.585,1.33],[5.705,1.445],[5.937,1.508],.0023,[94,98,61],.76)
  spike(-6.43,5.49,[5.646,1.355],[5.778,1.415],[6.023,1.448],.0019,[138,134,70],.81)
  spike(-6.32,5.535,[5.674,1.382],[5.817,1.43],[5.903,1.461],.0014,ivory,.73)
  spike(-7.034,6.079,[6.077,1.385],[6.159,1.548],[6.294,1.698],.002,[78,92,67],.59)
  spike(-7.007,6.155,[6.111,1.369],[6.121,1.516],[6.181,1.682],.0021,[96,102,65],.55)
  spike(-6.992,6.169,[6.134,1.335],[6.139,1.569],[5.99,1.602],.0022,[85,89,59],.56)
  spike(-6.921,6.018,[6.056,1.334],[6.138,1.516],[6.352,1.531],.0031,[73,81,66],.69)
  spike(-6.792,6.38,[6.161,1.35],[6.158,1.524],[5.967,1.608],.002,ivory,.56)
  spike(-6.943,6.041,[6.003,1.361],[6.076,1.482],[6.061,1.632],.005,[229,224,142],.51)
  spike(-6.839,6.089,[5.991,1.367],[6.093,1.479],[6.247,1.643],.007,[232,222,142],.46)
  spike(-6.49,5.928,[6.135,1.368],[6.204,1.498],[6.412,1.559],.0039,[83,96,65],.63)
  spike(-6.46,6.116,[6.205,1.341],[6.184,1.474],[6.066,1.573],.0028,[104,106,70],.81)
  awn(-6.225,5.61,[5.482,1.487],[5.445,1.624],[5.25,1.625],.0029,[244,236,166],.59)
  // A few loose threads rise through the flattened grass on the windward side.
  awn(-6.203,6.245,[6.223,1.386],[6.186,1.552],[6.087,1.661],.0022,[80,88,70],.46)
  awn(-6.223,6.108,[6.178,1.42],[6.223,1.64],[6.389,1.774],.0024,[92,106,70],.61)
  awn(-6.225,6.092,[6.194,1.47],[6.249,1.596],[6.326,1.622],.0037,[96,101,67],.67)
  awn(-6.201,6.025,[6.131,1.388],[6.211,1.514],[6.463,1.566],.0032,[73,88,70],.46)
  awn(-6.218,6.041,[6.166,1.463],[6.202,1.583],[6.227,1.726],.0024,[75,89,68],.51)
  awn(-6.194,5.761,[5.949,1.418],[6.178,1.492],[6.215,1.546],.0026,ivory,.56)
  awn(-6.194,5.461,[5.655,1.455],[5.8,1.496],[5.883,1.542],.0015,[88,89,54],.69)
  awn(-6.02,6.065,[6.184,1.38],[6.304,1.486],[6.427,1.461],.0034,[105,109,67],.48)
  awn(-6.04,5.88,[6.007,1.359],[6.162,1.417],[6.22,1.528],.0024,[104,99,54],.42)
  awn(-6.14,5.53,[5.773,1.442],[5.811,1.517],[5.842,1.545],.0023,[238,230,164],.56)
  fan(5.534,-6.296,1.171,.268,12,[115,118,73],.011,.24)
  fan(6.035,-6.434,1.234,.339,9,[94,106,72],.009,.17)
  fan(5.892,-6.232,1.22,.444,11,[208,199,111],.007,.214)
  for(let i=0;i<7;i++){
    const ink=i%2?reed:[217,207,135]
    blade(4.52+.43*rand(),-6.1-.2*rand(),1.078+.064*rand(),.35+.32*rand(),1.12,.0047,ink)
  }
  return m.finish()
}

export function flecks(){
  const rand=random(89102), m=mesh(48000)
  // Chips, scuffs and clusters of grass shadows on the footpath.
  for(let i=0;i<3700;i++){
    const platform=i<210
    const z=platform?rand()*2.3-.94:(rand()-.5)*62
    const x=platform?rand()*4-1.3:road(z)+(rand()-.5)*3.43
    if(z<-19||grassMask(x,z)>.38)continue
    const size=.016+.198*rand()**3
    const width=size*(.3+rand()*.77)
    const rgb=platform?lerp([119,104,97],[177,152,134],rand()):lerp([194,169,141],[241,220,191],rand())
    const point=(a,b)=>m.vertex(x+size*a,height(x+size*a,z+width*b)+.006,z+width*b,rgb,2)
    const n=point(-1,.12)
    point(.37,-1);point(-.42,.69);point(1.1,-.19)
    m.quad(n,n+1,n+2,n+3)
  }
  for(let i=0;i<890;i++){
    const x=(rand()-.5)*44,z=(rand()-.53)*46,y=height(x,z)+.2+rand()*2.51
    const sz=.004+.006*rand(),rgb=[255,255,226]
    const n=m.vertex(x,y,z,rgb,3,-sz,-sz)
    m.vertex(x,y,z,rgb,3,sz,-sz);m.vertex(x,y,z,rgb,3,-sz,sz);m.vertex(x,y,z,rgb,3,sz,sz)
    m.quad(n,n+1,n+2,n+3)
  }
  // Seeds suspended just above the heads of grass catch the backlight.
  for(const [x,y,z,r] of [[3.65,1.54,-9.24,.51],[5.85,1.43,-7.72,.57],[1.6,1.42,-13.7,1.22],[-5.66,1.32,-7.2,1.75],[5.87,1.47,-6.6,.4],[4.26,1.62,-8.6,.6]]){
    for(let i=0;i<18;i++){
      const X=x+(rand()-.5)*r*1.77,Y=y+(rand()-.5)*.25,Z=z+(rand()-.5)*.71
      const sz=.003+rand()**2*.009,rgb=[255,255,232]
      const n=m.vertex(X,Y,Z,rgb,3,-sz,-sz)
      m.vertex(X,Y,Z,rgb,3,sz,-sz);m.vertex(X,Y,Z,rgb,3,-sz,sz);m.vertex(X,Y,Z,rgb,3,sz,sz)
      m.quad(n,n+1,n+2,n+3)
    }
  }
  return m.finish()
}

// Small fans at the stone footing and along the ruts. Each blade is a bent
// strip with its own radius of curvature and a fixed point on the ground.
export function tufts(){
  const m=mesh(136000),rand=random(882)
  function fan(x,z,h,l,blades){
    const y=height(x,z)-.018
    for(let b=0;b<blades;b++){
      const theta=rand()*2*PI,lean=.25+rand()*1.32
      const dx=lean*cos(theta),dz=lean*sin(theta)
      const width=(h>.4&&x>1.9?.004+rand()*.012:.019+rand()*.058)*h,length=h*(.53+.58*rand())
      const shade=l+(rand()-.5)*.26
      let last
      for(let j=0;j<=5;j++){
        const u=j*.2,w=width*(1-u*.93)
        const reach=(.34+u*.47)*u*length
        const X=x+reach*dx+(h>.4?.29:.095)*u*length,Z=z+reach*dz
        const Y=y+u*length*(1.-.39*u*lean)
        const col=grassColor(shade-.21+.34*u,.15)
        const a=m.vertex(X+w*sin(theta),Y,Z-w*cos(theta),col,1,u,-length)
        m.vertex(X-w*sin(theta),Y,Z+w*cos(theta),col,1,u,length)
        if(j)m.quad(last,last+1,a,a+1)
        last=a
      }
    }
  }
  for(const [x,z,h,l] of [[1.581,-.14,.61,.697],[1.23,-.15,.32,.55],[1.88,-.021,.21,.37],
    [1.71,.406,.107,.22],[1.98,.006,.166,.16],[.59,.22,.093,.33],[-.68,.15,.175,.29]]){
    fan(x,z,h,l,12)
  }
  for(let i=0;i<610;i++){
    const z=rand()<.46?-5-rand()*6:12+rand()*8
    const x=z<0?2+rand()*6:road(z)-1.75-rand()*2.46
    fan(x,z,(.42+rand()*.52)*(z>0?.82:.95),.28+.42*rand(),6)
  }
  for(let i=0;i<1150;i++){
    const z=rand()*45-20, side=rand()>.5?1:-1
    const x=road(z)+side*(roadWidth(z)+(rand()-.72)*.53)
    const shade=side<0&&z>11?.125:.36+rand()*.15
    fan(x,z,.066+rand()*.129,shade,4+floor(4*rand()))
  }
  for(const [x,z,h,l] of [[1.97,.34,.13,.17],[2.02,.305,.115,.22],[2.06,.06,.133,.29],
    [2.04,-.044,.24,.31],[1.91,-.127,.282,.58],[1.31,.423,.096,.29],[1.42,.125,.059,.3],
    [1.29,.258,.077,.27],[1.09,.238,.063,.33],[2.142,.172,.105,.39]]){
    fan(x,z,h,l,10)
  }
  return m.finish()
}
