import * as T from './node_modules/three/build/three.module.min.js'

// Half spacing, width, height, vertical offset, lid coverage, pupil radius.
const faces=[
 [.48,.31,.36,.02,.17,.235],
 [.45,.34,.4,.15,.07,.276],
 [.52,.275,.31,.08,.2,.21],
 [.47,.31,.36,.02,.12,.228],
 [.49,.3,.36,.07,.47,.222],
 [.43,.24,.27,.03,.15,.18]
]
let coat
function makeCoat(){
 const points=[],colors=[]
 for(let j=0;j<44000;j++){
  const v=new T.Vector3().randomDirection()
  const k=Math.random(),wave=Math.sin(9*v.x+5*v.y)
  const front=T.MathUtils.smoothstep(v.z,.7,.94)
  const length=(.16+.23*k+.035*wave)*(1-.68*front)
  const point=u=>{
   const p=v.clone().multiplyScalar(1.42+length*u)
   p.x=p.x*(1.06-.055*v.y)+u*.076*Math.sin(7*v.y)
   p.y=p.y*.965-u*u*(.105+.055*wave)
   points.push(p.x,p.y,p.z)
   const l=(.6+.29*v.y-.15*v.x+.2*(1-v.z))*(.4+.6*k)
   colors.push(.004+u*.043*l,.022+u*.29*l,.25+u*1.22*l)
  }
  point(0);point(.56);point(.56);point(1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true}))
}

export function plushHead(index){
 const head=new T.Group()
 const core=new T.Mesh(new T.SphereGeometry(1.43,48,32),new T.MeshBasicMaterial({color:0x103bb9}))
 core.scale.set(1.06,.965,1)
 coat??=makeCoat()
 head.add(core,coat.clone())
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=384
 const c=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const surface=new T.PlaneGeometry(2.4,1.8,36,24)
 const p=surface.attributes.position
 for(let j=0;j<p.count;j++){
  p.setZ(j,1.595-.29*p.getX(j)**2-.34*p.getY(j)**2)
 }
 head.add(new T.Mesh(surface,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false})))
 // Gentle's resting expression with Thoughtful's eye spacing and smaller eyes.
 const [gap,w,h,down,lid,r]=index==='signature'
  ? [faces[5][0],.26,.30,.04,faces[0][4],.201]
  : faces[index]
 const ink='#080e29'
 function oval(x,y,a,b,color){
  c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 let previous=''
 function pose(t,x,y,mood=0,rest=0,reactionBlink=0,focus=0){
  const glance=(1-focus)*(T.MathUtils.smoothstep(t%8,4,4.38)-T.MathUtils.smoothstep(t%8,5.35,5.7))
  const blink=Math.max(reactionBlink,1-Math.abs(t%4.1-3.92)*8)
  const dx=.047*x*(1-glance)-.046*glance,dy=.036*y+.019*glance
  const key=[dx,dy,blink,mood,rest].map(n=>n.toFixed(3)).join()
  if(key===previous)return
  previous=key
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,512,384)
  c.setTransform(512/2.4,0,0,512/2.4,256,192)
  c.lineCap='round';c.strokeStyle=ink
  for(const s of [-1,1]){
   c.save();c.translate(s*gap,down)
   const coverage=T.MathUtils.lerp(lid,faces[4][4],rest)
   const top=-h*(1-(mood===1?0:coverage+(index===3?s*.14:0)))
   const edge=top+blink*(h*.92-top)
   c.lineWidth=.034
   if(mood===2||blink>.92){
    c.beginPath();c.moveTo(-w*.76,.05)
    c.quadraticCurveTo(0,mood===2?-.26:.18,w*.76,.05);c.stroke()
   }else{
    c.beginPath();c.ellipse(0,0,w,h,0,0,Math.PI*2);c.clip()
    c.beginPath();c.moveTo(-w,edge+.09);c.quadraticCurveTo(0,edge-.09,w,edge+.09)
    c.lineTo(w,h);c.lineTo(-w,h);c.closePath();c.clip()
    const shade=c.createLinearGradient(0,edge,0,h)
    shade.addColorStop(0,'#c9cbe1');shade.addColorStop(.29,'#fffaf0');shade.addColorStop(1,'#ece6df')
    c.fillStyle=shade;c.fillRect(-w,-h,2*w,2*h)
    const a=dx-s*.026,b=dy+.016
    oval(a,b,r,r*1.16,ink)
    oval(a-r*.31,b-r*.39,r*.19,r*.19,'white')
   }
   c.restore()
  }
  const mouth=down+h+.064
  if(mood===1)oval(0,mouth,.071,.089,ink)
  else{
   const width=mood===2?.176:.125
   c.lineWidth=.046;c.beginPath();c.moveTo(-width,mouth)
   c.quadraticCurveTo(0,mouth+(mood===2?.2:.135),width,mouth-.014);c.stroke()
  }
  map.needsUpdate=true
 }
 return {head,pose}
}
