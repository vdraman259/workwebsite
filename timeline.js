import * as T from './node_modules/three/build/three.module.min.js'
import {pathMotion,worldCenter,milestone} from './path-motion.mjs'
const pathTarget=pathMotion(0,4)
import {plushHead} from './plush.js'

const $=s=>document.querySelector(s)
const embedded=document.documentElement.classList.contains('embedded')
const stage=$('#stage'),nav=$('nav'),next=$('#next')
const stops=[...nav.children],pages=[...document.querySelectorAll('section')]
const sky=$('#sky').getContext('2d'),front=$('#front').getContext('2d')
const canvas=$('#traveller'),motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math,clamp=n=>Math.max(0,Math.min(n,1))
const ease=n=>T.MathUtils.smootherstep(n,0,1),lerp=T.MathUtils.lerp
const names=['Wipro','Meesho','Soroco','Avalara']
if(['heyraman.com','www.heyraman.com'].includes(location.hostname))$('#work').href='https://work.heyraman.com/'
let w,h,small,size,distance,finalTextBottom,target=0,position=0,current=-1,bank=0,last=0
let xAim=0,yAim=0,xPan=0,yPan=0
// A small transparent WebGL viewport moves with the character instead of
// allocating a full-screen depth buffer for a single furry mesh.
const scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,40)
camera.position.z=9
const {head,pose}=embedded?{}:plushHead('signature')
let renderer
if(!embedded&&canvas.getContext('webgl2',{alpha:true,antialias:true})){
 scene.add(head)
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 head.children[1].geometry.setDrawRange(0,88000)
}
function seek(i){
 if(embedded)return window.parent.travelTo(i)
 scrollTo({top:Math.max(0,Math.min(4,i))*distance/4,behavior:motion.matches?'instant':'smooth'})
}
stops.forEach((button,i)=>button.onclick=()=>seek(i))
next.onclick=()=>seek(current===4?0:current+1)
addEventListener('keydown',event=>{
 if(event.altKey||event.metaKey||event.ctrlKey)return
 if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
  event.preventDefault()
  seek(current+(event.key==='ArrowRight'?1:-1))
 }
})
let arrival=0,entryDirection=1
function scrollPosition(){
 target=4*clamp(scrollY/distance)
}
addEventListener('scroll',scrollPosition,{passive:true})
addEventListener('pointermove',e=>{xAim=e.clientX/w-.5;yAim=e.clientY/h-.5})
function resize(){
 w=stage.clientWidth;h=stage.clientHeight
 small=(w<=720&&h>510)||w<=h
 distance=Math.max(1,document.documentElement.scrollHeight-innerHeight)
 size=Math.min(w*(small?.55:.26),h*(small?.3:.41))
 finalTextBottom=pages[4].getBoundingClientRect().bottom-$('#copy').getBoundingClientRect().top
 renderer?.setSize(Math.round(size),Math.round(size))
 const ratio=embedded?1:Math.min(devicePixelRatio,1.5)
 for(const ctx of [sky,front]){
  ctx.canvas.width=w*ratio;ctx.canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
 }
 scrollPosition()
 if(!embedded)position=target
}
addEventListener('resize',resize)
resize()

// Stable scenery: travelling backwards revisits the same constellations.
let seed=76
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const stars=Array.from({length:1250},()=>[random(),random(),random()])
const nodes=Array.from({length:115},()=>[random()-.5,random()-.5,random()])
const edges=[]
nodes.forEach(([x,y],i)=>nodes.slice(0,i).forEach(([a,b],j)=>{
 if(Math.hypot(x-a,y-b)<.156)edges.push([i,j])
}))
const code=['const idea = () => {','return true;','if (curious) {','  build();','} else {','  tryAgain();','}','</>','01001101','function test()','npm run build','{ ...data }']
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'rgba(22,51,145,0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function tunnel(t){
 const scan=sin(t*1.35)
 // Expanding rings of live code leave an opening for the character.
 for(let i=0;i<10;i++){
  const z=(i/10+t*.033)%1
  const r=54+z*z*575
  sky.strokeStyle=`rgba(126,160,255,${.24*sin(PI*z)})`
  sky.beginPath();sky.ellipse(0,0,r,r*.86,-.36,.2,5.8);sky.stroke()
  for(let j=0;j<9;j++){
   const angle=j*PI*2/9+i*.64+t*.045
   sky.save()
   sky.translate(cos(angle)*r,sin(angle)*r*.86)
   sky.rotate(.24*sin(angle)-.22)
   sky.font=`${9+z*z*19}px monospace`
   sky.globalAlpha*=sin(PI*z)*(.38+.54*z)
   sky.fillStyle=(i+j)%6?'#92baff':'#ffe2af'
   sky.fillText(code[(i*7+j)%code.length],0,0)
   sky.restore()
  }
 }
 sky.save()
 sky.translate(scan*210,-185+45*cos(t*1.35))
 sky.rotate(-.1)
 sky.fillStyle='#ffe2af'
 sky.font='bold 22px monospace'
 sky.fillText('build();',0,0)
 sky.restore()
}
function mosaic(t,progress){
 // A tiled sunset ripples from coarse pixels into a finer image.
 for(let row=-13;row<=13;row++)for(let col=-17;col<=17;col++){
  const radius=Math.hypot(col,row)
  if(radius>17)continue
  const wave=sin(radius*.55-t*1.5)
  const ridge=4+2*sin(col*.28)+1.6*cos(col*.57)
  const sun=Math.hypot(col-7,row+5)<3.6
  sky.fillStyle=sun?'#ffdfaf':row>ridge+3?'#4262c4':row>ridge?'#9ea8ff':
   row>0?'#ed9d9a':row>-5?'#ac87d9':'#6382ea'
  sky.save()
  sky.globalAlpha*=ease((17-radius)/6)*(.48+.19*wave)
  const loose=1-ease(progress*1.65-(col+17)*.019)
  sky.translate(col*24+loose*120*sin(row*35+col),row*24+wave*8+loose*150*cos(col*27+row))
  const gap=2+wave*1.6
  for(const x of [-1,1])for(const y of [-1,1])
   sky.fillRect(x*6-5+gap/2,y*6-5+gap/2,10-gap,10-gap)
  sky.restore()
 }
}
function tangle(t,progress){
 for(let i=0;i<38;i++){
  const u=i/37
  sky.beginPath()
  for(let j=0;j<=128;j++){
   const a=j/128*2*PI
   const amount=progress
   const x=lerp(282*sin(a*2+u*1.6+t*.22),760*(j/128-.5),amount)
   const y=lerp(246*cos(3*a+u*2.7),82*sin(a+t*.7+u*.9)+100*(u-.5),amount)
   sky.lineTo(x,y)
  }
  sky.strokeStyle=i===19?'#ffe1a2':`rgba(131,170,255,${.12+u*.36})`
  sky.stroke()
 }
}
function network(t,progress){
 for(const [i,j] of edges){
  const [x,y]=nodes[i],[a,b]=nodes[j]
  sky.strokeStyle=x+.5<progress?'#91afff80':'#7999ff2e'
  sky.beginPath();sky.moveTo(x*910,y*680);sky.lineTo(a*910,b*680);sky.stroke()
 }
 for(const [x,y,z] of nodes){
  const on=x+.5<progress
  const pulse=sin(t*2+z*40)*.5+.5
  if(on&&z>.55)glow(sky,x*910,y*680,18+pulse*16,'#547dff99')
  dot(sky,x*910,y*680,1+z*3,on?(z>.93?'#ffdc9d':'#cee0ff'):'#526195')
 }
}
function world(i,x,y,t,progress){
 const scale=Math.min(w/(small?680:1430),h/(small?1660:950))
 sky.save()
 sky.translate(x+xPan*14,y+yPan*12)
 sky.scale(scale,scale)
 sky.textAlign='center'
 glow(sky,0,0,540,i===1?'#463676':'#183783')
 if(i===0)tunnel(t)
 if(i===1)mosaic(t,progress)
 if(i===2)tangle(t,progress)
 if(i===3)network(t,progress)
 sky.restore()
}
function paint(t,p,zoom,paused){
 const action=paused||entryDirection<0?1:ease((t-arrival-.18)/2.35)
 // Complete the scene as it leaves, even when scrolling past it quickly.
 const phase=i=>lerp(i< p?1:0,action,1-ease(Math.abs(p-i)*2))
 sky.fillStyle='#060916';sky.fillRect(0,0,w,h)
 front.clearRect(0,0,w,h)
 const unit=small?.65:1
 for(const [a,b,z] of stars){
  const x=((a-p*(.045+z*z*.43)-xPan*z*.03+t*.001*z+6)%1)*w
  const y=b*h+yPan*z*26
  sky.fillStyle=`rgba(172,198,255,${.13+.47*z+.1*sin(t+300*a)})`
  sky.fillRect(x,y,(.5+z*1.2+Math.abs(bank)*z*6)*unit,1.25*z+.55)
 }
 const flight=Math.min(3,p)
 // The camera translates along one continuous track, then pulls back.
 const screenX=i=>lerp(worldCenter(i,flight,small)*w,(.14+i*.24)*w,zoom)
 const screenY=i=>lerp((small?.598:.468)*h,(small?.606:.615)*h+(i%2?1:-1)*h*.045,zoom)
 for(let i=0;i<4;i++){
  const x=screenX(i),y=screenY(i)
  const opacity=lerp(1-ease((Math.abs(i-flight)-.18)/.65),1,zoom)
  if(opacity<=0)continue
  sky.save()
  sky.globalAlpha=opacity
  sky.translate(x,y)
  const scale=(1-zoom*.75)*(1+.09*Math.abs(bank))
  sky.scale(scale,scale)
  world(i,0,0,t,phase(i))
  sky.restore()
 }
 // Give the text and timeline breathing room even as foreground scenery passes.
 const shade=small?sky.createLinearGradient(0,0,0,h*.51):sky.createLinearGradient(0,0,w,0)
 const right=Math.round(flight)%2
 shade.addColorStop(0,small||!right?'#060916ef':'#06091600')
  shade.addColorStop(small?.72:right?.52:.48,small?'#060916ed':'#060916bd')
 shade.addColorStop(1,small||!right?'#06091600':'#060916ef')
 sky.globalAlpha=(1-zoom)*(1-sin(flight*PI)**2)
 sky.fillStyle=shade;sky.fillRect(0,0,w,h);sky.globalAlpha=1
 const bottom=sky.createLinearGradient(0,h*.73,0,h)
 bottom.addColorStop(0,'#06091600');bottom.addColorStop(1,'#060916ee')
 sky.fillStyle=bottom;sky.fillRect(0,h*.73,w,h*.27)
 // A single luminous thread ties the four scenes together.
 const pathY=x=>lerp((small?.745:.69)*h+sin(x*5.7+flight*5.7+t*.22)*h*.058,
  h*(small?.606:.615)-Math.cos((x-.14)*PI/.24)*h*.045,zoom)
 for(let j=-8;j<=8;j++){
  sky.beginPath()
  for(let k=0;k<=150;k++){
   const x=k/150
   sky.lineTo(w*x,pathY(x)+j*(.8+2.6*sin(x*6+p*5))*unit*(1-zoom*.8))
  }
  sky.strokeStyle=j===0?'#b6d5ff':'#628bff38';sky.stroke()
 }
 for(let i=0;i<4;i++){
  const x=screenX(i),y=screenY(i)
  if(zoom>.4){
   sky.save()
   sky.globalAlpha=ease((zoom-.4)/.6)
   glow(sky,x,y,42,'#82b8ff')
   dot(sky,x,y,4,'#ffffff')
   sky.font=`${small?12:16}px Arial`;sky.textAlign='center';sky.fillStyle='#eef3ff'
   sky.fillText(names[i],x,y+(small?38:68))
   sky.restore()
  }
 }
 const segment=Math.min(2,Math.floor(flight)),u=flight-segment
 const travel=u,dive=sin(PI*u)**2
 const restX=lerp(segment%2?.255:.735,segment%2?.735:.255,travel)
 const heroX=lerp(small?.5+.18*sin(PI*flight):restX,.5,zoom)
 const heroY=lerp(small?.588:.46,small?.426:.432,zoom)
 const sweep=2*action-1
 const focus=1-ease(Math.abs(p-current)*2)
 const attention=focus*(1-zoom)
 const gaze=[sin(t*1.35),sweep,-.7*cos(action*PI*2),sweep,0][current]*attention
 const vertical=[-.75+.18*cos(t*1.35),-.4,.45*sin(t*.7),-.5*sin(action*PI),0][current]*attention
 const tilt=(current===2?.32*(1-action):.08*sin(t*1.5))*attention-bank*.37+.14*dive
 const x=heroX*w+size*(sin(t*1.25)*.046+xPan*.1+gaze*.13)*(1-zoom)
 const y=heroY*h+sin(t*1.85)*size*.04+h*dive*(small?.035:.184)+yPan*size*.09
 const safeY=Math.max(y,finalTextBottom+size*.28+10)
 const centerY=lerp(y,safeY,zoom)
 const scale=1-.23*dive-.62*zoom+.27*zoom*phase(4)
 // Leave the character a clear path beneath the copy as it crosses the screen.
 $('#copy').style.transform=`translateY(${small?0:-5*dive}svh)`
 canvas.style.transform=`translate3d(${x-size/2}px,${centerY-size/2}px,0) scale(${scale})`
 // A handful of nearby particles fly past faster than the background.
 for(let i=0;i<46;i++){
  const [a,b,z]=stars[i]
  const q=((a-p*1.25+7+t*.006)%1)*w
  const v=pathY(q/w)+sin(i+t*.4)*42*unit
  dot(front,q,v,(.8+z*2)*unit,i%6?'#8fb6ffb3':'#ffdda0')
 }
 const lookX=gaze+bank*.65+xPan*.35*(1-zoom)
 const mood=dive>.62?1:current===1&&action>.8&&action<.98?2:0
 if(embedded)return {x:x/w,y:centerY/h,size:size*scale/h,lookX,vertical,tilt,mood}
 if(renderer){
  head.rotation.set(.2*vertical,.32*lookX,tilt)
  head.scale.set(1+.13*Math.abs(bank),1-.1*Math.abs(bank),1)
  pose(t,lookX,vertical,mood,0,0,1)
  renderer.render(scene,camera)
 }else{
  glow(front,x,centerY,size*.45,'#447dff')
  dot(front,x,centerY,size*.12,'#bcd9ff')
 }
}
function frame(ms,progress,panX,panY,paused=motion.matches){
 const dt=Math.max(0,Math.min(.1,(ms-last)/1000))
 last=ms
 const old=position
 if(embedded){target=progress;xAim=panX;yAim=panY}
 const destination=embedded?target:pathTarget(target)
 position=embedded?target:paused?Math.round(target):T.MathUtils.damp(position,destination,12,dt)
 if(Math.abs(position-destination)<.0002)position=destination
 bank=paused?0:T.MathUtils.damp(bank,Math.tanh((position-old)/Math.max(dt,.001)*.8),10,dt)
 xPan=paused?0:lerp(xPan,xAim,.06);yPan=paused?0:lerp(yPan,yAim,.06)
 // A small dead band prevents trackpad jitter from restarting the entrance.
 const index=milestone(position,current)
 if(index!==current){
  entryDirection=Math.sign(index-current)
  current=index
  arrival=ms/1000
  pages.forEach((page,i)=>{
   const visible=i===index
   page.setAttribute('aria-hidden',!visible)
   page.style.opacity=visible?1:0
   page.getAnimations().forEach(animation=>animation.cancel())
   if(visible&&!paused)page.animate([
    {opacity:.62,translate:`${entryDirection*2}vw 0`},
    {opacity:1,translate:'0 0'}
   ],{duration:290,easing:'cubic-bezier(.2,.7,.25,1)'})
  })
  stops.forEach((btn,i)=>i===index?btn.setAttribute('aria-current','step'):btn.removeAttribute('aria-current'))
  nav.classList.toggle('complete',index===4)
  $('#count').textContent=index===4?'2017 — Present':`0${index+1} / 04`
  next.textContent=index===4?'Replay my path':index===3?'View my path':`Next: ${names[index+1]}`
 }
 nav.style.setProperty('--progress',`${position*25}%`)
 const hero=paint(paused?0:ms/1000,position,ease(position-3),paused)
 if(embedded)return hero
 if(!paused)requestAnimationFrame(frame)
}
function refresh(){if(motion.matches)frame(performance.now())}
if(embedded)window.drawFlight=frame
else{
addEventListener('scroll',refresh,{passive:true})
addEventListener('resize',refresh)
motion.addEventListener('change',()=>frame(performance.now()))
frame(performance.now())
}
