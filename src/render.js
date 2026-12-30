import {mesh,workshop} from './geometry.js'
import {poster} from './poster.js'
import {sky,skyLens} from './sky.js'
import {finishPass} from './brush.js'
import {stop} from './stop.js'
import {lines} from './lines.js'
import {height,foundation,terrain,meadow,flecks,heath,tufts} from './field.js'

function props(){
  const map=document.createElement('canvas')
  map.width=map.height=1536
  const ctx=map.getContext('2d')
  ctx.setTransform(64,0,0,64,512,1024)
  const m=mesh(122000),tools=workshop(m,ctx)
  stop(tools)
  lines(tools,height)
  return [m.finish(),map]
}
function dome(){
  const m=mesh(40),{panel}=workshop(m)
  for(const axis of [0,1,2])for(const sign of [-1,1]){
    const p=(x,y)=>{
      const a=[0,0,0];a[axis]=sign*182
      a[(axis+1)%3]=182*x;a[(axis+2)%3]=182*y
      return a
    }
    panel(p(-1,-1),p(1,-1),p(1,1),p(-1,1),5,'#ffffff')
  }
  return m.finish()
}
export async function setup(canvas){
  const binary=fetch('src/summer.filamat').then(res=>res.arrayBuffer())
  await new Promise(resolve=>Filament.init([],resolve))
  const F=Filament,e=F.Engine.create(canvas,{antialias:true}),swap=e.createSwapChain(),scene=e.createScene()
  const draw=e.createRenderer(),entities=F.EntityManager.get(),cam=e.createCamera(entities.create())
  const view=e.createView()
  view.setScene(scene);view.setCamera(cam);view.setPostProcessingEnabled(false)
  const mat=e.createMaterial(new Uint8Array(await binary)).createInstance()
  const sampler=new F.TextureSampler(F.MinFilter.LINEAR,F.MagFilter.LINEAR,F.WrapMode.CLAMP_TO_EDGE)
  function texture(name,image){
    const {width,height}=image
    const pixels=image.getContext('2d').getImageData(0,0,width,height).data
    const tex=F.Texture.Builder().width(width).height(height).levels(1)
      .sampler(F.Texture$Sampler.SAMPLER_2D).format(F.Texture$InternalFormat.RGBA8).build(e)
    tex.setImage(e,0,F.PixelBuffer(new Uint8Array(pixels.buffer),F.PixelDataFormat.RGBA,F.PixelDataType.UBYTE))
    mat.setTextureParameter(name,tex,sampler)
  }
  const A=F.VertexAttribute,T=F.VertexBuffer$AttributeType
  function upload({vertices,indices}){
    const vb=F.VertexBuffer.Builder().vertexCount(vertices.byteLength/24).bufferCount(1)
      .attribute(A.POSITION,0,T.FLOAT3,0,24)
      .attribute(A.COLOR,0,T.UBYTE4,12,24).normalized(A.COLOR)
      .attribute(A.UV0,0,T.FLOAT2,16,24).build(e)
    vb.setBufferAt(e,0,vertices)
    const ib=F.IndexBuffer.Builder().indexCount(indices.length).bufferType(F.IndexBuffer$IndexType.UINT).build(e)
    ib.setBuffer(e,indices)
    const id=entities.create()
    F.RenderableManager.Builder(1).culling(false)
      .geometry(0,F.RenderableManager$PrimitiveType.TRIANGLES,vb,ib)
      .material(0,mat).castShadows(false).receiveShadows(false).build(e,id)
    scene.addEntity(id)
  }
  const [scenery,shade]=props()
  texture('shade',shade)
  texture('sky',await sky())
  texture('poster',poster())
  texture('heath',heath())
  mat.setFloat3Parameter('pole',[5.08,foundation(5.08,-4.9),-4.9])
  upload(scenery);upload(terrain());upload(flecks());upload(tufts())
  for(const cell of meadow())upload(cell)
  upload(dome())
  const finish=finishPass(canvas)
  let aspect
  function resize(){
    const w=innerWidth,h=innerHeight
    const d=Math.min(Math.max(1.65,devicePixelRatio),Math.sqrt(3880000/(w*h)))
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    aspect=w/h
    view.setViewport([0,0,canvas.width,canvas.height])
  }
  addEventListener('resize',resize);resize()
  return (time,{eye,target,fov})=>{
    const vertical=Math.atan(Math.tan(fov*Math.PI/360)*Math.max(1,Math.min(1.75,1.51/aspect)))*360/Math.PI
    cam.setProjectionFov(vertical,aspect,.045,355,F.Camera$Fov.VERTICAL)
    cam.lookAt(eye,target,[0,1,0])
    mat.setFloat4Parameter('skyLens',skyLens(eye))
    mat.setFloat4Parameter('clockEye',[time,...eye])
    // Filament can skip a frame while the GPU catches up. Only sample
    // the back buffer when this frame has actually been submitted.
    if(!draw.beginFrame(swap))return false
    draw.renderView(view)
    draw.endFrame()
    finish(target[1]-eye[1],2*Math.tan(vertical*Math.PI/360))
    return true
  }
}
