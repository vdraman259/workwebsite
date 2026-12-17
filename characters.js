import * as T from './node_modules/three/build/three.module.min.js'
import {plushHead} from './plush.js'
import {RoundedBoxGeometry} from './node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'

const params=new URLSearchParams(location.search)
const studies=params.has('plush')
const plush=params.has('archive')
const hybrid=plush||params.has('hybrid'),orbitMode=hybrid||params.has('orbit')
const names=studies?['Gentle','Innocent','Plush','Curious','Dreamy','Thoughtful']:plush?['Baby','Mochi','Curious','Sleepy','Little Professor','Cosmic']:hybrid?['Scholar','Hybrid','Stargazer']:orbitMode?['Original','Pocket','Scholar','Scout','Dreamer','Stargazer']:['Orbit','Professor','Ember','Mochi','Pixel','Inky']
let still=true
if(studies){
 document.title='Face studies · Raman Namboodiripad'
 document.querySelector('h1').innerHTML='Face <i>studies.</i>'
 const back=document.querySelector('header a')
 back.href='?archive'
 back.textContent='Previous studies'
 const toggle=document.createElement('button')
 toggle.textContent='Play motion'
 toggle.onclick=()=>{
  still=!still
  toggle.textContent=still?'Play motion':'Still view'
 }
 document.querySelector('body>div>nav').firstChild.replaceWith(toggle)
 document.querySelector('#moods button').textContent='Relaxed'
}
const traits=['A tiny wave','Soft bounce','Follows the satellite','Slow blink & breathing','A thoughtful paw to the cheek','A trail of stardust']
let look=1,soft=hybrid
if(orbitMode){
 document.title='Orbit studies · Raman Namboodiripad'
 document.querySelector('h1').innerHTML='Orbit <i>studies.</i>'
 const back=document.querySelector('header a')
 back.href=hybrid?'?orbit':'?hybrid'
 back.textContent=hybrid?'Orbit variations':'Hybrid preview'
 if(plush){
  document.title='Orbit · Personality studies'
  document.querySelector('h1').innerHTML='Meet <i>Orbit.</i>'
  back.href='?hybrid'
  back.textContent='Previous hybrid'
  document.querySelector('body>div>nav').firstChild.textContent='Hover or tap to see each little habit.'
 }else if(hybrid){
  const link=document.createElement('a')
  link.href='?plush';link.textContent='New studies'
  back.after(link)
  document.body.classList.add('hybrid')
  document.querySelector('h1').innerHTML='Orbit <i>hybrid.</i>'
  const options=document.createElement('div')
  options.id='looks'
  document.querySelector('main').after(options)
  const softness=document.createElement('button')
  softness.textContent='Soft features'
  softness.setAttribute('aria-pressed',true)
  softness.onclick=()=>{
   soft=!soft
   softness.setAttribute('aria-pressed',soft)
  }
  document.querySelector('#moods').before(softness)
  ;['Glasses only','Both','Ring only'].forEach((label,index)=>{
   const b=document.createElement('button')
   b.textContent=label
   b.setAttribute('aria-pressed',index===look)
   b.onclick=()=>{
    look=index
    for(const option of options.children)option.setAttribute('aria-pressed',option===b)
   }
   options.append(b)
  })
 }
}
const main=document.querySelector('main'), compare=document.querySelector('#compare')
let mood=0,solo=false,mouseX=innerWidth/2,mouseY=innerHeight/2
const picks=new Set()
const triggers=names.map(()=>-10000)
const models=names.map((name,i)=>{
 const button=document.createElement('button')
 button.className='model'
  button.innerHTML=`<span class="view"></span><span class="label"><small>0${i+1}</small>${name}</span>`
  if(plush||studies){
   const detail=document.createElement('span')
   detail.className='trait';detail.textContent=studies?['Relaxed upper lids','Lower face, fuller pupils','Smaller, wider-set eyes','One lifted eyelid','Heavy lids, soft gaze','Small, close-set eyes'][i]:traits[i]
   button.append(detail)
   button.onpointerenter=button.onfocus=()=>{triggers[i]=performance.now()}
  }
 button.setAttribute('aria-pressed',false)
 button.onclick=()=>{
  if(solo){setSolo(false);return}
  if(picks.has(i))picks.delete(i)
  else if(picks.size<3)picks.add(i)
  else {document.querySelector('#note').textContent='Deselect a favorite to swap it.';return}
  button.setAttribute('aria-pressed',picks.has(i))
  compare.disabled=!picks.size
  note()
 }
 main.append(button)
 return button
})
function note(){document.querySelector('#note').textContent=picks.size?[...picks].map(i=>names[i]).join(' + '):'Pick up to three favorites.'}
function setSolo(mode){
 solo=mode
 main.classList.toggle('compare',mode)
 models.forEach((el,i)=>el.hidden=mode&&!picks.has(i))
 compare.textContent=solo?'Show all':'View picks'
 note()
 scrollTo(0,0)
}
compare.onclick=()=>setSolo(!solo)
const moods=[...document.querySelectorAll('#moods button')]
moods.forEach((b,i)=>b.onclick=()=>{
 mood=i
 moods.forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
})
addEventListener('pointermove',e=>{mouseX=e.clientX;mouseY=e.clientY})
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.autoClear=false
document.body.append(renderer.domElement)
const resize=()=>renderer.setSize(innerWidth,innerHeight)
resize();addEventListener('resize',resize)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,50)
camera.position.z=10
scene.add(new T.HemisphereLight(0xffffff,0x959bd2,1.6))
const light=new T.DirectionalLight(0xfff8ed,2.3)
light.position.set(-4,6,6);scene.add(light)
const rim=new T.DirectionalLight(0xb7cbff,3)
rim.position.set(3,4,-4);scene.add(rim)
const sphere=new T.SphereGeometry(1,40,32)
function mesh(parent,geometry,color,x,y,z,flat=false){
 const material=flat?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.52})
 const m=new T.Mesh(geometry,material)
 parent.add(m);m.position.set(x,y,z);return m
}
function oval(parent,color,x,y,z,w,h,d,flat){
 const m=mesh(parent,sphere,color,x,y,z,flat)
 m.scale.set(w,h,d);return m
}
function fur(parent,base,tip,count){
 const pos=[],colors=[]
 const root=new T.Color(base),end=new T.Color(tip)
 for(let i=0;i<count;i++){
  const v=new T.Vector3().randomDirection()
  const k=Math.random(),r=1.04+k*.17+.035*Math.sin(v.x*7+v.y*6)
  const p=v.clone().multiplyScalar(r)
  p.x+=.06*v.y+.04*Math.sin(6*v.y);p.y-=.07+.04*Math.sin(v.x*7)
  pos.push(...v.toArray(),...p.toArray())
  const l=.5+.34*v.y-.15*v.x+.16*(1-v.z)
  colors.push(...root.toArray(),...end.clone().multiplyScalar(l*(.5+k)).toArray())
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 parent.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true})))
}
const black=0x0a0b1b,cream=0xfff9eb
function build(index){
 const variant=plush?6:hybrid?[2,6,5][index]:orbitMode?index:0
 const i=orbitMode?0:index
 const head=new T.Group(),eyes=[],ears=[]
 const [base,tip]=[[0x0b24b0,0x349cff],[0x99877d,0xfff4dc],[0xbd3413,0xffa321],[0x5431b8,0xc2a3ff],[0x72edd3,0xe0fff8],[0x080912,0x414369]][i]
 const body=oval(head,base,0,0,0,1.46,i===3?1.21:1.43,1.43)
 if(i===4){
  head.remove(body)
  mesh(head,new RoundedBoxGeometry(3.25,2.6,2.25,8,.8),base,0,0,0)
  mesh(head,new RoundedBoxGeometry(2.83,1.92,.6,8,.3),black,0,0,.98)
  oval(head,cream,0,1.52,0,.045,.4,.045)
  oval(head,0xffcf57,0,1.95,0,.2,.2,.2)
 }else fur(body,base,plush&&index===5?0x70ceff:tip,28000)
 if(i===2){
  for(let j=0;j<3;j++){
   const tuft=oval(head,0xff9d25,(j-1)*.32,1.58,0,.19,.65-j*.08,.21)
   tuft.rotation.z=.65-j*.54
  }
 }
 if(variant===1)body.scale.set(1.56,1.22,1.38)
 const glasses=new T.Group(),orbit=new T.Group(),paws=[]
 if(hybrid){
  for(const side of [-1,1]){
   const paw=oval(head,base,side*.86,-1.12,1.06,.31,.37,.31)
   fur(paw,base,tip,1600)
   paws.push({paw,side})
  }
 }
 head.add(glasses,orbit)
 const scholar=!plush&&(variant===2||variant===6)
 if(scholar)oval(glasses,0x152039,0,.12,2.03,.13,.045,.05)
 if(variant===3){
  const band=mesh(head,new T.TorusGeometry(1.73,.11,14,70,Math.PI),0x192347,0,0,0)
  band.scale.y=1.1
 }
 if(variant===4){
  for(let j=0;j<3;j++){
   const tuft=oval(head,base,(j-1)*.24,1.49,-.06,.16,.52-j*.065,.15)
   tuft.rotation.z=.73-j*.35
   fur(tuft,base,tip,2400)
  }
 }
 if(variant>=5){
   const halo=mesh(orbit,new T.TorusGeometry(2.12,plush?.013:.022,12,120),0xffd379,0,variant===6?-.38:-.04,0,true)
  halo.rotation.set(variant===6?2.03:1.93,-.22,0)
   oval(halo,0xffdb7a,2.12,0,0,.125,.125,.125,true)
   if(plush&&index===5)for(let j=1;j<22;j++){
    const radius=.068*(1-j/23)
    oval(halo,0xffdd81,2.12*Math.cos(.076*j),-2.12*Math.sin(.076*j),0,radius,radius,radius,true)
   }
 }
 for(const s of [-1,1]){
  if(scholar)mesh(glasses,new T.TorusGeometry(.545,.045,14,72),0x17203a,.59*s,.12,2.03)
  if(variant===3){
   oval(head,0x111c37,s*1.69,-.06,0,.34,.63,.65)
   oval(head,0xffb841,s*1.88,-.06,.03,.21,.49,.54)
  }
  if(i===5||i===1){
   const ear=mesh(head,new T.ConeGeometry(.65,1.35,32),base,s*1.07,1.28,0)
   ear.rotation.z=-s*.35
   if(i===5)oval(head,0x7973d0,s*1.16,1.35,.33,.18,.38,.12).rotation.z=-s*.35
  }
  if(i===3){
   const ear=oval(head,base,s*1.54,-.24,0,.46,1.16,.55)
   fur(ear,base,tip,6500);ears.push({ear,s})
  }
  if(i===4)oval(head,base,s*1.63,0,0,.25,.55,.51)
  const eye=new T.Group(),pupil=new T.Group()
  head.add(eye);eye.add(pupil)
  if(plush){
   const white=oval(eye,0xfffcf4,0,0,0,.268,.304,.038,true)
   oval(pupil,0x090a12,0,0,0,.188,.218,.018,true)
   oval(pupil,0xffffff,-.051,.061,.018,.041,.041,.004,true)
   const crescent=mesh(eye,new T.TorusGeometry(.16,.034,10,32,Math.PI),black,0,-.055,.02,true)
   crescent.scale.y=.72
   eyes.push({eye,pupil,s,white,crescent,rest:eye.position.clone(),width:1})
   continue
  }
  eye.position.set(s*[.46,.58,.6,.61,.5,.57][i],i===1?.02:.14,i===4?1.32:1.61)
  if(variant===1)eye.position.set(s*.54,.06,1.61)
  if(scholar)eye.position.set(s*.59,.12,1.61)
  if(variant===4)eye.position.set(s*.51,.02,1.61)
  if(variant===5)eye.position.set(s*.47,.28,1.61)
  eye.scale.setScalar([1,1.17,.94,1,.78,1,.94][variant])
  if(i===0||i===1||i===5)oval(eye,i===5?0xffd95b:cream,0,0,0,.45,.54,.39)
  const size=variant?[0,.33,.266,.25,.334,.31,.29][variant]:[.285,.28,.205,.25,.125,.205][i]
  oval(pupil,i===4?tip:black,0,0,0,size,size*(i===4?2.6:i===5?1.88:1.22),size*.76,i===4)
  if(i!==4){
   oval(pupil,0xffffff,-size*.29,size*.36,size*.69,.065,.065,.065,true)
   oval(pupil,0xffffff,size*.34,-size*.33,size*.71,.029,.029,.029,true)
  }
  eyes.push({eye,pupil,s,rest:eye.position.clone(),width:eye.scale.x})
  if(i===1)mesh(head,new T.TorusGeometry(.535,.046,12,60),0x34233a,s*.58,.02,1.98)
  if(i===0&&[0,1,4].includes(variant))oval(head,0xff91ae,s*(variant===1?1.04:.855),variant===1?-.43:-.31,1.59,.18,.084,.09)
  if(variant===4)for(let j=0;j<3;j++)oval(head,0x9edbff,s*(.76+j*.13),-.48+.08*(j%2),1.64,.035,.035,.035,true)
  if(i===5)for(let j=0;j<3;j++)oval(head,cream,s*1.17,-.37-j*.14,1.47,.45,.013,.014).rotation.z=s*(.13-j*.14)
 }
 if(i===1){
  oval(head,black,0,.03,1.97,.1,.04,.04)
  oval(head,0xff9e14,0,-.33,1.89,.17,.2,.13)
 }
 const mouthColor=i>=4?tip===0x414369?cream:tip:black
 const smile=mesh(head,new T.TorusGeometry(.17,.034,12,36,Math.PI*.8),mouthColor,0,i===1?-.56:-.36,i===4?1.32:1.89,true)
 smile.rotation.z=Math.PI*1.1
 const surprise=oval(head,mouthColor,0,-.45,i===4?1.33:1.89,.115,.15,.08,true)
 if(variant===1){smile.position.y=-.49;surprise.position.y=-.57}
 return {head,eyes,ears,smile,surprise,variant,glasses,orbit,paws,body}
}
const cast=names.map((_,i)=>studies?plushHead(i):build(i))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function animateStudy(model,i,t,ms,x,y){
 const {head,body,eyes,orbit,paws,smile,surprise}=model
 const sin=Math.sin,cos=Math.cos
 const phase=reduced.matches?0:Math.min((ms-triggers[i])/1000,(t+i*.73)%6)
 const pulse=(center,length)=>Math.max(0,1-Math.abs(phase-center)/length)**2
 const lift=sin(Math.PI*Math.min(1,phase/1.6))**2
 const bob=i===1?lift:0
 const squash=i===1?.14*(pulse(.14,.14)+pulse(1.6,.18))-.06*bob:0
 const adjust=i===4?lift:0
 const breathing=i===3?.046*sin(t*1.65):.014*sin(t*2.4+i)
 const offset=[-.21,-.08,.02,-.13,-.005,.03][i]
 const lens=[1.04,.87,.94,.94,1.1,.9][i]
 const angle=t*(i===5?1.4:.76)+i
 const halo=orbit.children[0]
 halo.rotation.z=angle
 halo.rotation.x=i===5?2.25:2.09
 halo.position.y=i===0?-.54:-.42
 head.rotation.z+=i===2?.26*lift:i===3?-.19:.04*sin(t)
 head.position.y+=bob*.38
 body.scale.set([1.54,1.72,1.46,1.63,1.51,1.44][i]*(1+squash),
  [1.53,1.12,1.4,1.23,1.44,1.45][i]*(1+breathing-squash),1.43)
 head.rotation.z-=adjust*.14
 for(const {eye,pupil,s,white,crescent} of eyes){
  eye.position.set(.5*lens*s,offset+.05,1.62)
  eye.rotation.y=s*.28
  eye.scale.x=[1.14,.84,1,.92,.96,1.03][i]
  const sleepy=i===3&&mood===0
  const blink=Math.max(0,1-Math.abs((t+i*.51)%4.2-3.9)*9)
  eye.scale.y=eye.scale.x*(sleepy?.54-.42*lift:1)*(1-.92*blink)
  crescent.visible=mood===2
  white.visible=pupil.visible=!crescent.visible
  pupil.scale.setScalar(mood===1?1.05:1)
  pupil.position.set(x*.024,-y*.022,.04)
  if(i===2||i===5){
   const track=i===2?lift:.65
   pupil.position.x+=(cos(angle)*.055-x*.024)*track
   pupil.position.y+=(sin(angle)*.025-.018+y*.022)*track
  }
 }
 smile.position.y=surprise.position.y=offset-.43
 smile.scale.multiplyScalar(.8)
 for(const {paw,side} of paws){
  const wave=i===0&&side===1?lift:0
  const reach=side===1?adjust:0
  paw.scale.set(.26,.31,.25)
  paw.position.x+=side*(wave*(.55+.13*sin(phase*17))+.15*reach)
  paw.position.y+=wave*.8+reach*.59+(i===1?.21:0)
  paw.position.z=1.18+reach*.96
  paw.rotation.z+=wave*.55*sin(phase*17)
 }
}
let last=0
renderer.setAnimationLoop(ms=>{
 if(ms-last<32)return
 last=ms
 const paused=studies?still:reduced.matches
 const t=paused?0:ms/1000
 renderer.setScissorTest(false);renderer.clear();renderer.setScissorTest(true)
 cast.forEach(({head,eyes,ears,smile,surprise,variant,glasses,orbit,paws,body},i)=>{
  const r=models[i].firstChild.getBoundingClientRect()
  if(!r.width||r.bottom<0||r.top>innerHeight)return
  const x=paused?0:Math.tanh((mouseX-r.x-r.width/2)/300)
  const y=paused?0:Math.tanh((mouseY-r.y-r.height/2)/300)
  camera.aspect=r.width/r.height;camera.updateProjectionMatrix()
  renderer.setViewport(r.x,innerHeight-r.bottom,r.width,r.height)
  renderer.setScissor(r.x,innerHeight-r.bottom,r.width,r.height)
  if(studies){
   head.scale.setScalar(1.38*Math.min(1,camera.aspect))
   head.rotation.set(.12*y,.17*x,.064*Math.sin(t))
   head.position.y=.06*Math.sin(t*1.5)
   cast[i].pose(t,x,y,mood)
   scene.add(head);renderer.render(scene,camera);scene.remove(head)
   return
  }
  const scale=Math.min(1.2,1.18*r.width/r.height)*(variant>=5?.9:1)
  if(variant===6){
   const speed=reduced.matches?1:.18
   const targetY=look===2?3.5:(soft?-.085:0)
   glasses.position.y+=(targetY-glasses.position.y)*speed
   glasses.visible=glasses.position.y<2.6
   const size=orbit.scale.x+((look===0?0:1)-orbit.scale.x)*speed
   orbit.scale.setScalar(size)
   orbit.visible=size>.05
   orbit.children[0].rotation.z=t*.85
  }
  head.scale.setScalar(scale*(mood===1?1.04:1))
  head.position.y=(i===0?0:-.13)+.08*Math.sin(t*2+i)
  head.rotation.set(.14*y,.22*x,.08*Math.cos(t*1.4+i)+(mood===2?.14:0))
  if(hybrid){
   body.scale.set(soft?1.53:1.46,soft?1.31:1.43,1.43)
   glasses.scale.x=soft?.93:1
   if(variant!==6)glasses.position.y=soft?-.085:0
   smile.position.y=soft?-.42:-.36
   if(soft)head.rotation.z+=.09*Math.sin(t*1.8+i)
   for(const {paw,side} of paws){
    paw.visible=soft
    paw.position.x=side*(mood===1?1.01:.71)
    paw.position.y=(mood===1?-.57:-1.08)+.045*Math.sin(t*3+side)
    paw.rotation.z=side*(mood===1?-.28:.44)
   }
  }
  for(const {eye,pupil,s,rest,width} of eyes){
   if(hybrid){
    eye.position.copy(rest)
    eye.position.x*=soft?.93:1
    eye.position.y-=soft?.085:0
    eye.scale.x=width*(soft?1.06:1)
   }
   eye.scale.y=eye.scale.x*(mood===2?.76:1)*(1-.94*Math.max(0,1-Math.abs((t+i*.51)%4.2-3.9)*11))
   pupil.position.set(x*.068-s*.021,-y*.08+(variant===5?.07:0),orbitMode?.38:[.38,.38,.13,.13,.04,.39][i])
   pupil.scale.setScalar((mood===1?.72:1)*(soft?1.15:1))
  }
  ears.forEach(({ear,s})=>ear.rotation.z=s*(.34+.09*Math.cos(t*3)+(mood===1?.65:0)))
  surprise.visible=mood===1;smile.visible=!surprise.visible
  smile.scale.setScalar(mood===2?1.42:1)
  if(plush)animateStudy(cast[i],i,t,ms,x,y)
  scene.add(head);renderer.render(scene,camera);scene.remove(head)
 })
})
