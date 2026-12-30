export const {sin,cos,sqrt,abs,max,min,PI,exp,hypot,floor} = Math
export const clamp=x=>min(1,max(0,x)), mix=(a,b,k)=>a+(b-a)*k
export const smooth=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
export const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
export const plus=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const norm=v=>v.map(t=>t/(hypot(...v)||1))
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
const roll=random(6922), table=Float32Array.from({length:65536},roll)
export function noise(x,y){
  const i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j)
  const k=(i+349*j)&65535
  return mix(mix(table[k],table[(k+1)&65535],u),mix(table[(k+349)&65535],table[(k+350)&65535],u),v)
}
export function mesh(cap){
  const f=new Float32Array(cap*6), c=new Uint8ClampedArray(f.buffer), ix=new Uint32Array(cap*4)
  let n=0,l=0
  return {
    vertex(x,y,z,rgb,kind=0,u=0,v=0){
      const j=n*6
      f[j]=x;f[j+1]=y;f[j+2]=z
      const p=j*4+12
      c[p]=rgb[0];c[p+1]=rgb[1];c[p+2]=rgb[2];c[p+3]=kind
      f[j+4]=u;f[j+5]=v
      return n++
    },
    face(a,b,d){ix[l++]=a;ix[l++]=b;ix[l++]=d},
    quad(a,b,d,e){ix[l++]=a;ix[l++]=b;ix[l++]=d;ix[l++]=b;ix[l++]=e;ix[l++]=d},
    finish(){
      if(n>cap||l>ix.length)throw Error('Mesh capacity exceeded '+n+' / '+cap+' verts, '+l+' indices')
      return {vertices:new Uint8Array(f.buffer,0,n*24),indices:ix.subarray(0,l)}
    }
  }
}

export function workshop(m,shadow){
  const rand=random(711)
  function tri(a,b,c,hex,normal,kind=0){
    const value=parseInt(hex.slice(1),16)
    const col=[value>>16,value>>8&255,value&255]
    const n=normal||norm(cross(plus(b,a,-1),plus(c,a,-1)))
    const sun=-.73*n[0]+.62*n[1]-.30*n[2]
    let light=.08+.81*smooth(-.10,.44,sun)+.13*sun
    const shade=[col[0]*.508+16,col[1]*.55+19,col[2]*.61+25]
    const v=lerp(shade,col,light).map(k=>k*(.985+.03*rand()))
    if(n[1]<-.56 && a[1]>4) {v[0]*=1.09;v[1]*=1.15;v[2]*=.806}
    if(kind===4||kind===6)v.splice(0,3,...col)
    const id=m.vertex(...a,v,kind)
    m.vertex(...b,v,kind);m.vertex(...c,v,kind);m.face(id,id+1,id+2)
    if(shadow && a[1]<9){
      shadow.beginPath()
      for(const [x,y,z] of [a,b,c])shadow.lineTo(x+y*1.17,z+y*.48)
      shadow.fill()
    }
  }
  function panel(a,b,c,d,kind,hex,normal){
    tri(a,b,c,hex,normal,kind);tri(c,d,a,hex,normal,kind)
  }
  function box([x,y,z],[w,h,d],hex,yaw=0){
    const cc=cos(yaw),s=sin(yaw)
    const p=Array.from({length:8},(_,i)=>{
      const a=(i&1?.5:-.5)*w,b=(i&4?.5:-.5)*d
      return [x+cc*a+s*b,y+(i&2?.5:-.5)*h,z+cc*b-s*a]
    })
    for(const [a,b,c,d] of [[4,5,7,6],[1,0,2,3],[0,4,6,2],[5,1,3,7],[6,7,3,2],[0,1,5,4]])
      panel(p[a],p[b],p[c],p[d],0,hex)
  }
  function tube(a,b,r,hex,r2=r,segments=10,kind=0){
    const axis=norm(plus(b,a,-1))
    const t=norm(cross(axis,abs(axis[1])>.94?[0,0,1]:[0,1,0])),u=cross(axis,t)
    const dir=i=>plus(t.map(v=>v*cos(i*2*PI/segments)),u,sin(i*2*PI/segments))
    let p=plus(a,t,r),q=plus(b,t,r2)
    for(let i=1;i<=segments;i++){
      const v=dir(i),s=plus(a,v,r),e=plus(b,v,r2)
      panel(p,s,e,q,kind,hex)
      tri(a,s,p,hex,null,kind);tri(b,q,e,hex,null,kind)
      p=s;q=e
    }
  }
  function ball([x,y,z],[w,h,d],hex,kind=0){
    const p=(i,j)=>{
      const a=i*PI/6,b=j*PI/8
      return [x+w*sin(b)*cos(a),y+h*cos(b),z+d*sin(b)*sin(a)]
    }
    for(let i=0;i<12;i++)for(let j=0;j<8;j++)
      panel(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),kind,hex)
  }
  return {tri,box,ball,tube,panel,mesh:m}
}
