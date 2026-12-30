import {setup} from './render.js'
import {foundation} from './field.js'
import {clamp,sin,cos,PI,plus} from './geometry.js'

const $=s=>document.querySelector(s)
const canvas=$('canvas'),nav=$('nav'),label=$('span')
const zh = navigator.language.startsWith('zh')
if (!zh) {
  document.documentElement.lang = 'en'
  canvas.setAttribute('aria-label', 'Summerline. Drag to look around, scroll to zoom, press 1 through 6 to choose a view or Space to play the sequence.')
  nav.setAttribute('aria-label', 'Camera controls')
  for (const [name, hint] of Object.entries({
    play: 'Play sequence · Space', prev: 'Previous view', next: 'Next view',
    home: 'Meadow · R', full: 'Full screen · F'
  })) {
    const button = $('#' + name)
    button.title = hint
    button.setAttribute('aria-label', hint)
  }
}
const y=foundation(5.08,-4.9)
// Eye, aim, vertical FOV and cut frame in the 30 fps reel.
const shots=[
  [[.2,5.48,14.41],[.17,3.477,.35],33.2,0],
  [[3.6144,1.1366,1.248],[1.9329,.7408,.1661],48.4821,116],
  [[6.409,y+1.69,-2.176],[5.079,y+1.952,-4.9],32.1,208],
  [[4.90213,y+7.19595,-3.94655],[4.97347,y+7.31810,-4.9],43.6666,335],
  [[6.4,1.59,9.8],[6.14,2.499,22],34,426],
  [[4.35065,y+1.109,-2.48009],[4.2124,y+4.06951,-4.962],47.1434,518]
]
let index=0,playing=false,frame=0,yaw=0,pitch=0,zoom=1,wind=0,still=false
function shot(i){
  index=(i+shots.length)%shots.length
  label.textContent='0'+(index+1)+' / 06'
  canvas.dataset.shot=index+1
  yaw=pitch=0;zoom=1
}
function camera(){
  const [eye,aim,fov]=shots[index]
  const [x,y,z]=plus(aim,eye,-1)
  const a=Math.atan2(x,-z)+yaw,t=(clamp((Math.atan2(y,Math.hypot(x,z))+pitch)/PI+.5)-.5)*3.1
  return {eye,target:plus(eye,[sin(a)*cos(t),sin(t),-cos(a)*cos(t)]),fov:fov*zoom}
}
function play(v){
  playing=v
  $('#play path').setAttribute('d',v?'M8 5v14M16 5v14':'M6 4 L20 12 6 20 Z')
  const hint = zh ? (v ? '暂停分镜' : '播放分镜') : (v ? 'Pause sequence' : 'Play sequence')
  $('#play').title = hint + (zh ? ' · 空格' : ' · Space')
  $('#play').setAttribute('aria-label', hint)
}
function select(i){
  play(false);shot(i);frame=shots[index][3]
  if(!still)wind=frame/30
}
function toggle(){
  if(!playing){shot(index);if(!still)wind=frame/30}
  play(!playing)
}
function fullscreen(){
  if(document.fullscreenElement)document.exitFullscreen()
  else document.documentElement.requestFullscreen?.()
}
let timer
function show(){
  nav.classList.add('show')
  clearTimeout(timer)
  timer=setTimeout(()=>nav.classList.remove('show'),2150)
}
$('#home').onclick=()=>select(0)
$('#next').onclick=()=>select(index+1)
$('#prev').onclick=()=>select(index-1)
$('#play').onclick=toggle
$('#full').onclick=fullscreen
nav.onpointermove=show
nav.onclick=e=>{e.target.closest('button')?.blur();show()}
addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
  const k=e.key.toLowerCase()
  if(k===' '){e.preventDefault();toggle()}
  if(k==='r')select(0)
  if(k==='f')fullscreen()
  if(k==='p')still=!still
  if(k==='arrowright')select(index+1)
  if(k==='arrowleft')select(index-1)
  if(/^[1-6]$/.test(k))select(+k-1)
  if(k==='h')nav.classList.contains('show')?nav.classList.remove('show'):show()
})
const points=new Map()
const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)}
function scale(factor){play(false);zoom=.43+clamp((zoom*factor-.43)/1.19)*1.19}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,e);show()
}
canvas.onpointermove=e=>{
  const prev=points.get(e.pointerId)
  if(!prev){show();return}
  const old=points.size===2?distance():0
  points.set(e.pointerId,e)
  if(old){scale(old/Math.max(1,distance()));return}
  play(false)
  const k=shots[index][2]*zoom*.01745/innerHeight
  yaw-=(e.x-prev.x)*k;pitch+=(e.y-prev.y)*k
}
canvas.onpointercancel=canvas.onpointerup=e=>points.delete(e.pointerId)
canvas.ondblclick=()=>select(index)
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(e.deltaY*.0008))}
async function start(){
  const render=await setup(canvas)
  const q=new URLSearchParams(location.search)
  select(Math.round(clamp(((+q.get('shot')||1)-1)/5)*5))
  if(q.has('play'))play(true)
  let last=performance.now()
  function tick(now){
    const dt=Math.min(.12,Math.max(0,(now-last)/1000));last=now
    if(!still)wind+=dt
    if(playing){
      frame=(frame+dt*30)%720
      if(frame>719.999999)frame=0
      const i=shots.findLastIndex(s=>s[3]<=frame+1e-6)
      if(i!==index){
        if(i===0&&!still)wind=frame/30
        shot(i)
      }
    }
    const drawn=render(wind,camera())
    requestAnimationFrame(tick)
    return drawn
  }
  tick(last)
  $('output').textContent=''
  canvas.dataset.ready='1'
}
start().catch(err => {
  const message = $('output')
  message.classList.add('failed')
  message.textContent = zh ? '场景未加载。请使用支持 WebGL 2 的浏览器。' : 'This scene could not load. Please use a browser with WebGL 2 enabled.'
  const film = document.createElement('a')
  film.href = 'https://github.com/Rockiez/Summerline/releases/latest/download/Summerline.mp4'
  film.textContent = zh ? '下载 24 秒短片' : 'Download the 24-second film'
  message.appendChild(film)
  console.error(err)
})
