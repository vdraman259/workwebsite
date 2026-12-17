import {setupMusic} from './music.js?v=path3'
import {setupShowcase} from './showcase.js?v=selected'
import {pathMotion,milestone,galleryMotion} from './path-motion.mjs'
const cue=setupMusic(document.querySelector('#music'),true)
const intro=document.querySelector('article.intro')
const opening=intro.innerHTML
const chapters=[
 [intro.querySelector('h1').firstChild.textContent,intro.querySelector('i').textContent],
  ['“How do I','figure this out?”','That question has led to most of my side projects, several late nights and a growing collection of things I once had no idea how to build.'],
 ['My path','Where I’ve worked','From building software to telling stories and designing AI tools.'],
 ['Here’s what figuring','things out looks like']
]
const last=chapters.length-1
const career=[
 ['Wipro','wipro.svg','I built web applications','for a government ministry.'],
 ['Meesho','meesho.png','Building Meesho’s tech employer brand','through stories and campaigns.'],
 ['Soroco','soroco.png','Explaining process intelligence','to enterprise buyers.'],
 ['Avalara','avalara.svg','Building AI agents and knowledge systems','across seven products.']
]
const extra=career.length
const pathTarget=pathMotion(2,2+extra)
const flight=document.querySelector('#flight')
window.travelTo=i=>seek(2+i)
addEventListener('keydown',event=>{
 if(event.altKey||event.metaKey||event.ctrlKey||document.querySelector('dialog[open]'))return
 if(active===2&&['ArrowLeft','ArrowRight'].includes(event.key)){
  event.preventDefault()
  seek(2+beat+(event.key==='ArrowLeft'?-1:1))
 }
})
let beat=0,raw=0
const still=document.querySelector('#still')
const previews=document.querySelector('#previews')
const gallery=previews.querySelector('.projects')
const allWork=previews.querySelector('#allWork')
let entrance=galleryMotion(0)
function stageGallery(progress){
 entrance=galleryMotion(progress)
 article.style.opacity=entrance.title
 article.style.translate=`0 ${(1-entrance.title)*12}px`
 allWork.style.opacity=entrance.link
 allWork.inert=!entrance.link
 const columns=matchMedia('(orientation:portrait)').matches?2:3
 entrance.posters.forEach((amount,i)=>{
  const tile=gallery.children[i]
  const depth=1-amount
  const side=i%columns-(columns-1)/2
  tile.inert=!amount
  tile.style.opacity=amount
  tile.style.transform=depth
   ?`translate3d(${side*5*depth}%,${(16+Math.floor(i/columns)*7)*depth}%,${-360*depth}px) rotateY(${side*22*depth}deg) rotateX(${12*depth}deg)`
   :''
 })
}
let galleryEdge
new ResizeObserver(()=>{
 if(previews.hidden)return
 const rect=gallery.getBoundingClientRect()
 galleryEdge={right:rect.right/stage.clientWidth,top:rect.top/stage.clientHeight}
 if(reduced.matches)render()
}).observe(gallery)
let inspecting=null,drift=0
setupShowcase(previews,workURL,value=>{inspecting=value})
const stage=document.querySelector('#stage'),article=document.querySelector('article'),next=document.querySelector('#next')
const preference=matchMedia('(prefers-reduced-motion: reduce)')
const reduced={matches:preference.matches}
const motionButton=document.querySelector('#motion')
function setMotion(paused){
 reduced.matches=paused
 stage.classList.toggle('paused',paused)
 motionButton.setAttribute('aria-pressed',paused)
 motionButton.title=paused?'Resume animation':'Pause animation'
 if(paused){
   for(const animation of stage.getAnimations({subtree:true})){
    if(animation.animationName!=='poster-float')animation.cancel()
   }
  for(const animation of flight.contentDocument?.getAnimations()??[])animation.cancel()
 }
 update()
}
const meteor=document.querySelector('#meteor')
let nextMeteor=performance.now()+5000
function shootStar(now){
 if(now<nextMeteor||document.hidden||reduced.matches)return
 nextMeteor=now+30000+Math.random()*30000
 meteor.style.left=`${36+Math.random()*48}%`
 meteor.style.top=`${9+Math.random()*12}%`
 const angle=-16-Math.random()*12
 meteor.animate({
  transform:[`rotate(${angle}deg)`,`rotate(${angle}deg) translateX(-26vw)`],
  opacity:[0,.85,.47,0]
 },{duration:1050,easing:'ease-out'})
}
let active=-1,position=0,target=0,render=()=>{},puzzleStart=0,loopReady=false,lastScroll=0
function seek(step){scrollTo({top:step*(document.documentElement.scrollHeight-innerHeight)/(last+extra),behavior:reduced.matches?'instant':'smooth'})}
function openSelectedWork(){
 scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})
 target=raw=last+extra
 syncChapter()
 render()
 previews.focus({preventScroll:true})
}
function go(i){
 if(i===last)return openSelectedWork()
 seek(i)
}
const shortcuts=new Map([
 [document.querySelector('#home'),0],
 [document.querySelector('#journey'),2],
 [document.querySelector('#work'),last]
])
for(const [button,index] of shortcuts)button.onclick=()=>go(index)
document.querySelector('.name').onclick=event=>{
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
 event.preventDefault()
 go(0)
}
const buttons=chapters.map(([a,b],i)=>{
 const btn=document.createElement('button')
 btn.ariaLabel=a+' '+b.replaceAll('<br>',' ')
 btn.onclick=()=>go(i)
 document.querySelector('#steps').append(btn)
 return btn
})
next.onclick=()=>active===2&&beat<extra?seek(3+beat):go((active+1)%chapters.length)
function update(){
 lastScroll=performance.now()
 document.querySelector('.name').classList.toggle('compact',scrollY>36)
 target=Math.max(0,Math.min(last+extra,scrollY*(last+extra)/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
 if(loopReady&&!reduced.matches)return
 raw=reduced.matches?Math.round(target):target
 syncChapter()
 render()
}
function syncChapter(){
 // Hold the camera on Scene 03 while the four career beats advance.
 position=raw-Math.max(0,Math.min(extra,raw-2))
 const i=Math.round(position)
 const changed=i!==active
 if(i!==active){
  const previous=active
  active=i
  if(i===1&&previous<1)puzzleStart=performance.now()
  if(i===2&&previous===1)cue('flight')
  for(const [link,index] of shortcuts){
   if(i===index)link.setAttribute('aria-current','location')
   else link.removeAttribute('aria-current')
  }
  buttons.forEach((b,j)=>b.setAttribute('aria-current',i===j))
  const [title,italic,body]=chapters[i]
  article.classList.toggle('intro',i===0)
  article.classList.toggle('career',i===2)
  article.classList.toggle('finale',i===last)
  previews.hidden=i!==last
  inspecting=null
  article.innerHTML=i===0?opening:i===last?`<h1>${title} <i>${italic}</i></h1>`:`<h1>${title}<br><i>${italic}</i></h1><p>${body}</p>`
  if(i===0){
    const explore=article.querySelector('a')
    explore.href='#selected-work'
    explore.onclick=event=>{
     if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
     event.preventDefault()
     openSelectedWork()
    }
   explore.onpointerenter=explore.onfocus=()=>{tiltStart=performance.now()}
  }
  still.textContent=['Raman Namboodiripad','One little puzzle. Twenty-seven pieces.','Code → Stories → Systems',''][i]
  if(i===2){
   article.insertAdjacentHTML('beforeend',`<div id="companies" role="group" aria-label="Explore my career">${career.map(([name,image])=>`<button><img src="${image}" alt="${name}"></button>`).join('')}</div><div id="sentence" aria-live="polite"></div>`)
   article.querySelectorAll('button').forEach((button,j)=>button.onclick=()=>seek(2+j))
  }
  if(previous>=0){
   article.classList.add('enter')
   article.getAnimations().forEach(animation=>animation.cancel())
   if(!reduced.matches&&i!==last&&previous!==last)article.animate([
    {opacity:0,translate:`0 ${i>previous?12:-12}px`},
    {opacity:1,translate:'0 0'}
   ],{duration:360,easing:'cubic-bezier(.22,.7,.25,1)'})
  }
   next.hidden=false
   next.textContent=i===last?'Back to start':'Scroll to explore'
 }
 if(i===last)stageGallery(position-2)
 else if(changed){
  article.style.opacity=''
  article.style.translate=''
 }
 const step=milestone(Math.max(0,Math.min(extra,raw-2)),beat)
 if(i===2&&(changed||beat!==step)){
  beat=step
  next.hidden=beat===extra-1
  next.textContent=next.hidden?'':beat===extra?'Selected work':`Next: ${career[beat+1][0]}`
  const [name,,start,finish]=career[beat]||['Overview','','I don’t always know how.','But I’ll figure it out.']
  const sentence=document.querySelector('#sentence')
  sentence.setAttribute('aria-label',name)
  sentence.innerHTML=`${start} <i>${finish}</i>`
  document.querySelector('#companies').classList.toggle('complete',beat===extra)
  article.querySelectorAll('button').forEach((button,j)=>{
   if(j===beat)button.setAttribute('aria-current','step')
   else button.removeAttribute('aria-current')
  })
  if(!reduced.matches)sentence.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:320})
 }
}
let tiltStart=-1000
addEventListener('scroll',update,{passive:true})
motionButton.onclick=()=>setMotion(!reduced.matches)
preference.addEventListener('change',()=>setMotion(preference.matches))
flight.addEventListener('load',update)
setMotion(preference.matches)
if(previews.dataset.preview||location.hash==='#selected-work')openSelectedWork()
start().catch(()=>{sceneFallback()})
async function start(){
const [T,{plushHead}]=await Promise.all([import('./node_modules/three/build/three.module.min.js'),import('./plush.js')])
const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,60)
camera.position.z=10
const renderer=new T.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.25))
renderer.domElement.setAttribute('aria-hidden','true')
stage.prepend(renderer.domElement)
const group=()=>new T.Group(),world=group()
const {head:creature,pose}=plushHead('signature')
scene.add(world);world.add(creature)
const stars=new T.BufferGeometry(),points=[],seeds=[]
for(let i=0;i<4600;i++){
 const depth=16+Math.random()*20
 points.push((Math.random()-.5)*depth*1.96,(Math.random()-.5)*depth,10-depth)
 seeds.push(Math.random())
}
stars.setAttribute('position',new T.Float32BufferAttribute(points,3))
stars.setAttribute('seed',new T.Float32BufferAttribute(seeds,1))
const sky=new T.Points(stars,new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 uniforms:{clock:{value:0},ratio:{value:renderer.getPixelRatio()}},
 vertexShader:`
  attribute float seed;
  uniform float clock,ratio;
  varying float brightness;
  void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   float depth=clamp(18./-p.z,.5,1.35);
   float shimmer=sin(clock*(.6+seed)+seed*137.);
   brightness=(.27+.36*seed+.14*shimmer)*depth;
   gl_PointSize=max(1.,ratio*(1.15+1.7*seed*seed)*depth);
   gl_Position=projectionMatrix*p;
  }`,
 fragmentShader:`
  varying float brightness;
  void main(){
   float glow=1.-smoothstep(.04,.5,length(gl_PointCoord-.5));
   gl_FragColor=vec4(.66,.76,1.,brightness*glow);
  }`
}))
sky.renderOrder=-1
scene.add(sky)
const cube=group(),layers=[]
world.add(cube)
const keyLight=new T.DirectionalLight(0xffffff,2.1)
keyLight.position.set(-3,6,4)
scene.add(keyLight,new T.HemisphereLight(0xf6f8ff,0x7783cf,1.85))
// Round the corners of one shared block by projecting its edges onto a smaller box.
const block=new T.BoxGeometry(.32,.32,.32,8,8,8)
const vertices=block.attributes.position,normals=block.attributes.normal
for(let i=0;i<vertices.count;i++){
 const v=new T.Vector3().fromBufferAttribute(vertices,i)
 const core=v.clone().clampScalar(-.12,.12)
 const n=v.sub(core).normalize()
 core.addScaledVector(n,.04)
 vertices.setXYZ(i,core.x,core.y,core.z)
 normals.setXYZ(i,n.x,n.y,n.z)
}
const colors=[0x587aff,0x93cfff,0xfaf3dc,0xffb550,0x4753dc].map(color=>new T.MeshStandardMaterial({color,roughness:.42}))
for(let y=-1;y<=1;y++){
 const layer=group()
 cube.add(layer);layers.push(layer)
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
  const piece=new T.Mesh(block,colors[(x*3+y*4+z+10)%colors.length])
  piece.position.set(x,0,z)
  layer.add(piece)
 }
}
// The corner floats independently, then docks with the moving top layer.
const loose=layers[2].children[2]
loose.material=colors[3].clone()
loose.material.emissive.setHex(0xff941c)
world.add(loose)
const socket=new T.Vector3(),inspection=new T.Vector3()
const flightPoint=new T.Vector3()
const viewHeight=20*Math.tan(camera.fov*Math.PI/360)
let lastFlight=-1,lastPuzzleTime=0,soundedStop=0
 let px=0,py=0,tx=0,ty=0,mobile
 let lastActivity=performance.now(),rest=0
 const wake=()=>{lastActivity=performance.now()}
 for(const event of ['pointermove','pointerdown','keydown','scroll'])addEventListener(event,wake,{passive:true})
addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5})
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight
 mobile=w<=680&&h>510
 camera.aspect=w/h;camera.updateProjectionMatrix()
 renderer.setSize(w,h,false)
 world.scale.setScalar(Math.min(mobile?.47:1,camera.aspect*(mobile?1.06:.57)))
 update()
}
const mix=v=>T.MathUtils.smoothstep(v,0,1)
render=()=>{
 const t=reduced.matches?0:performance.now()/1000
  px+=((reduced.matches?0:tx)-px)*.06;py+=((reduced.matches?0:ty)-py)*.06
 sky.material.uniforms.clock.value=t
 if(reduced.matches)sky.position.set(0,0,0)
 else sky.position.set(.46*Math.sin(t*.055)-px*.58,.32*Math.sin(t*.073)+py*.45+raw*.12,raw*.46)
 const a=mix(position),b=mix(position-1),finale=active===last?entrance.arrival:0
 const glance=active===last?entrance.glance:mix((position-2.1)/.32)
 // Only the current chapter owns props. Ease them out before the text switches.
 const reveal=1-T.MathUtils.smoothstep(Math.abs(position-active),.25,.5)
 world.position.set((mobile?0:1.73)*camera.aspect+px*.18,mobile?1.63:0,0)
 creature.position.set(0,Math.sin(t*1.5)*.085+.98*a,0)
 const searching=a-b
 const travel=Math.max(0,Math.min(extra,raw-2))
 const journeyTime=travel
 const draw=flight.contentWindow.drawFlight
 const blend=draw?mix((raw-1.38)/.62)*(1-mix((raw-6)/.59)):0
 if(blend!==lastFlight){
  lastFlight=blend
  flight.style.opacity=blend
  flight.inert=blend<.5
  flight.style.pointerEvents=flight.inert?'none':'auto'
  stage.classList.toggle('flying',blend>0)
  sky.visible=blend<1
 }
 const heroWeight=draw&&raw>=6?1-finale:blend
 const hero=heroWeight?draw(t*1000,journeyTime,px,py,reduced.matches):null
 if(!heroWeight)soundedStop=0
 if(hero&&blend&&!reduced.matches&&performance.now()-lastScroll>160&&Number.isInteger(journeyTime)&&soundedStop!==journeyTime){
  soundedStop=journeyTime
  cue(journeyTime===extra?'finish':'settle')
 }
 const looking=(hero?heroWeight*hero.lookX:0)-.58*glance
 const acting=active===1?reveal:0
 // Finish the solve before scattering the pieces, even mid-inspection.
 const dock=mix((raw-1.02)/.21)
 const exit=mix((raw-1.26)/.46)
 const seconds=reduced.matches?3.5:raw>.5&&raw<1.72?Math.max(0,t-puzzleStart/1000)%10:0
 if(active===1&&!reduced.matches&&dock<.5&&lastPuzzleTime<.95&&seconds>=.95&&seconds<1.3)cue('burst')
 lastPuzzleTime=seconds
 const lean=mix(seconds/.85)-mix((seconds-1)/.4)
 const burst=mix((seconds-.95)/.48)
 const lift=(mix((seconds-2)/.88)-mix((seconds-4.35)/.95))*(1-dock)
 const turn=mix((seconds-3)/1.05)
 const solve=mix((seconds-5.45)/1.3)
 const spread=(burst-.52*mix((seconds-1.45)/.65))*(1-solve)*(1-dock)
 const proud=mix((seconds-6.65)/.38)-mix((seconds-7.75)/.55)
 const startled=active===1&&seconds>1.13&&seconds<2.1
 const follow=searching*.15+acting*(-.95*lift+.1*Math.sin(seconds*2)*burst)+looking
 const cubeSize=raw<1?reveal:1-mix((raw-1.42)/.3)
 cube.visible=loose.visible=raw>.5&&cubeSize>0
 if(cube.visible){
  cube.position.set(.14,-.92+.05*Math.sin(t*1.4)+.13*proud,.12).multiplyScalar(cubeSize)
  cube.rotation.set(.4+py*.12,-.46+.1*Math.sin(t*.7)+px*.18,.06)
  cube.scale.setScalar(cubeSize)
  const step=.35+.42*spread*(1-exit)+3.8*exit/cubeSize
  layers.forEach((layer,i)=>{
   layer.rotation.y=(i===1?-1:1)*(.32*spread*(1-exit)+exit*.85)
   layer.position.y=(i-1)*step
   for(const piece of layer.children){
    piece.position.set(Math.sign(piece.position.x)*step,0,Math.sign(piece.position.z)*step)
   }
  })
  cube.updateMatrix()
  layers[2].updateMatrix()
  socket.set(-step,0,step).applyMatrix4(layers[2].matrix).applyMatrix4(cube.matrix)
  inspection.set(-1.68,1.12+.09*Math.sin(seconds*3),.65).multiplyScalar(cubeSize)
  loose.position.copy(socket).lerp(inspection,lift)
  loose.position.x-=.34*Math.sin(lift*Math.PI)*cubeSize
  loose.scale.setScalar(cubeSize*(1+.48*lift))
  loose.material.emissiveIntensity=.38*lift
  loose.quaternion.copy(cube.quaternion).multiply(layers[2].quaternion)
  loose.rotateY(turn*Math.PI*.5)
  loose.rotateX(.55*lift*Math.sin(turn*Math.PI))
 }
 creature.position.x+=-.08*searching+acting*(.14*lean-.24*lift)
 creature.position.y+=.2*searching+acting*(-.32*lean+.17*spread+.12*proud)
 const idle=T.MathUtils.smoothstep(performance.now()-lastActivity,4000,5500)
 rest=reduced.matches?0:T.MathUtils.lerp(rest,idle,.12)
 const blink=active===1&&!reduced.matches?Math.max(0,1-Math.abs(seconds-1.46)*7):0
 drift=reduced.matches?0:T.MathUtils.lerp(drift,inspecting??(.6*Math.sin(t*.85)),.075)
 const mood=hero&&blend>.5?hero.mood:startled?1:proud>.45?2:0
 const vertical=T.MathUtils.lerp(py*(1-rest)+.7*a-.5*lift*acting,hero?.vertical??0,heroWeight)+.32*glance
 pose(t,follow+px*(1-rest)*(1-blend)+drift*finale,vertical,mood,rest*(1-searching)*(1-blend)*(1-finale),blink*acting,blend+finale*(1-blend))
 creature.scale.setScalar(1-.53*a)
 const tilt=reduced.matches||active!==0?0:.055*Math.sin(Math.PI*mix((performance.now()-tiltStart)/850))
 creature.rotation.set(py*.22+.14*a-.12*lift*acting,px*.3-(mobile?0:.21)+follow*.38,Math.sin(t*.9)*.035+.065-.12*follow+tilt+.25*acting*spread)
 if(finale){
  const portrait=camera.aspect<=1
  const edge=galleryEdge??{right:.86,top:.24}
  const above=portrait||edge.right>.9
  const radius=Math.min(above?.049:.071,camera.aspect*(above?.085:.064))
  const x=above?Math.min(.87,edge.right-.04):edge.right+radius*.74/camera.aspect
  const y=edge.top+(above?-.049:.14)+.005*Math.sin(t*1.5)
  flightPoint.set((x-.5)*viewHeight*camera.aspect,(.5-y)*viewHeight,0)
  flightPoint.sub(world.position).divideScalar(world.scale.x)
  creature.position.copy(flightPoint)
  creature.scale.setScalar(radius*viewHeight/(1.8*world.scale.x))
  creature.rotation.y=T.MathUtils.lerp(creature.rotation.y,drift*.18-.14,finale)
  creature.rotation.z+=(.23-drift*.1)*finale
 }
 if(hero){
  flightPoint.set((hero.x-.5)*viewHeight*camera.aspect,(.5-hero.y)*viewHeight,0)
  flightPoint.sub(world.position).divideScalar(world.scale.x)
  creature.position.lerp(flightPoint,heroWeight)
  const size=hero.size*viewHeight/(5.16*world.scale.x)
  const push=Math.sin(Math.PI*heroWeight)**2
  creature.position.y+=push*(raw>=6?.38:0)
  creature.scale.setScalar(T.MathUtils.lerp(creature.scale.x,size,heroWeight)+push*(raw>=6?.09:.32))
  creature.rotation.x=T.MathUtils.lerp(creature.rotation.x,hero.vertical*.2,heroWeight)
  creature.rotation.y=T.MathUtils.lerp(creature.rotation.y,hero.lookX*.32,heroWeight)-.21*glance
  creature.rotation.z=T.MathUtils.lerp(creature.rotation.z,hero.tilt,heroWeight)+.12*glance
 }
  renderer.render(scene,camera)
  if(firstFrame){
   firstFrame=false
   document.getElementById('arrival')?.remove()
  }
}
let firstFrame=true
addEventListener('resize',resize)
resize()
let lastRender=performance.now(),slowFrames=0
loopReady=true
renderer.setAnimationLoop(now=>{
 if(reduced.matches)return
 // Cap at ~30fps: halves main-thread rendering work while keeping motion smooth.
 if(now-lastRender<33)return
 const delta=(now-lastRender)/1000
 lastRender=now
 // Drop supersampling on constrained GPUs before sacrificing scroll responsiveness.
 if(document.visibilityState==='visible'&&renderer.getPixelRatio()>1){
  slowFrames=delta>.035?slowFrames+1:0
  if(slowFrames>=3){
   renderer.setPixelRatio(1)
   sky.material.uniforms.ratio.value=1
  }
 }
 // Ease the camera to a stop without taking control of the user's scroll position.
 const destination=pathTarget(target)
 if(raw!==destination){
  raw=T.MathUtils.damp(raw,destination,9,Math.min(delta,.075))
  if(Math.abs(raw-destination)<.0005)raw=destination
  syncChapter()
 }
 shootStar(now)
 render()
})
}
