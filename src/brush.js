// Thin, broken edges in vegetation. The fixed grain is sampled in picture
// space, while the silhouettes and the wind themselves stay in 3D.
export function finishPass(canvas){
  const gl=canvas.getContext('webgl2')
  const program=gl.createProgram(),copy=gl.createTexture()
  function shader(type,source){
    const stage=gl.createShader(type)
    gl.shaderSource(stage,source)
    gl.compileShader(stage)
    if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(stage))
    gl.attachShader(program,stage)
    gl.deleteShader(stage)
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
    void main(){
      gl_Position=vec4(vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.),0.,1.);
    }`)
  shader(gl.FRAGMENT_SHADER,`#version 300 es
    precision highp float;
    uniform sampler2D source;
    uniform vec2 horizon;
    out vec4 paint;
    vec2 seed(vec2 p){
      vec3 v=fract(p.xyx*vec3(.11369,.13787,.14937));
      v+=dot(v,v.yxz+19.19);
      return fract((v.xx+v.yz)*v.zy)-.5;
    }
    vec2 noise(vec2 v){
      vec2 cell=floor(v),s=smoothstep(vec2(0.),vec2(1.),fract(v));
      return mix(mix(seed(cell),seed(cell+vec2(1,0)),s.x),
        mix(seed(cell+vec2(0,1)),seed(cell+vec2(1)),s.x),s.y);
    }
    void main(){
      vec2 size=vec2(textureSize(source,0)),texel=1./size;
      vec2 pixel=texel*size.y/720.,uv=gl_FragCoord.xy*texel;
      vec2 paper=gl_FragCoord.xy*720./size.y;
      vec3 under=texture(source,uv).rgb;
      float foliage=smoothstep(.028,.11,under.g-under.b+.4*(under.g-under.r));
      float gold=smoothstep(.15,.27,under.r-under.b)*smoothstep(-.04,.014,under.g-under.r);
      float slope=(uv.y-.5)*horizon.y+horizon.x;
      float leaf=max(foliage,gold)*(1.-smoothstep(.24,.37,slope))*(1.-smoothstep(.555,.75,under.b));
      float blades=leaf*smoothstep(.045,.17,under.g-under.b);
      vec2 skew=vec2(paper.x-.74*paper.y,paper.y+.4*paper.x);
      vec2 fibres=noise(skew*vec2(.48,.19)),edge=noise(skew*.91);
      vec2 shift=(fibres*1.13+edge*.51+noise(skew*.094)*1.84)*blades;
      vec2 point=uv+shift*pixel;
      vec2 a=vec2(.63,.38)*pixel,b=vec2(-.31,.664)*pixel;
      vec3 core=texture(source,point).rgb;
      vec3 mixed=(texture(source,point+a).rgb+texture(source,point-a).rgb+
                  texture(source,point+b).rgb+texture(source,point-b).rgb)*.25;
      vec3 color=mix(core,mixed,.43+.036*leaf);
      vec2 stroke=pixel*vec2(.82,.95);
      vec3 back=texture(source,point-stroke).rgb;
      vec3 front=texture(source,point+stroke).rgb;
      color=mix(color,(back+front)*.5,blades*.094);
      color=mix(color,vec3(.91,.895,.78),.028*leaf);
      color+=vec3(.012,.009,.011)*leaf;
      color+=(seed(floor(paper*1.3)).x*.011+fibres.y*.009)*(.44+.56*leaf);
      paint=vec4(color,1.);
    }`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  const horizon=gl.getUniformLocation(program,"horizon")
  let w=0,h=0
  return (elevation,span)=>{
    const current=gl.getParameter(gl.CURRENT_PROGRAM)
    const unit=gl.getParameter(gl.ACTIVE_TEXTURE)
    gl.activeTexture(gl.TEXTURE0)
    const prev=gl.getParameter(gl.TEXTURE_BINDING_2D)
    const sampler=gl.getParameter(gl.SAMPLER_BINDING)
    const depth=gl.isEnabled(gl.DEPTH_TEST)
    gl.bindSampler(0,null)
    gl.bindTexture(gl.TEXTURE_2D,copy)
    if(w!==canvas.width||h!==canvas.height){
      w=canvas.width;h=canvas.height
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,w,h,0,gl.RGB,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    }
    gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h)
    gl.disable(gl.DEPTH_TEST)
    gl.useProgram(program)
    gl.uniform2f(horizon,elevation,span)
    gl.drawArrays(gl.TRIANGLES,0,3)
    if(depth)gl.enable(gl.DEPTH_TEST)
    gl.useProgram(current)
    gl.bindTexture(gl.TEXTURE_2D,prev)
    gl.bindSampler(0,sampler)
    gl.activeTexture(unit)
  }
}
