// Sample each drawing once. The same points travel between drawings on scroll.
export function makeJourney(T,world){
 const canvas=document.createElement('canvas')
 canvas.width=720;canvas.height=320
 const c=canvas.getContext('2d',{willReadFrequently:true})
 const count=4200,points=new Float32Array(count*3)
 const smooth=(value,start,end)=>T.MathUtils.smoothstep(value,start,end)
 function sample(draw){
  c.clearRect(0,0,720,320)
  c.save()
  c.textAlign='center'
  c.fillStyle=c.strokeStyle='white'
  draw()
  c.restore()
  const data=c.getImageData(0,0,720,320).data,ink=[]
  for(let i=3;i<data.length;i+=4)if(data[i]>100)ink.push(i>>2)
  const result=new Float32Array(points.length)
  for(let i=0;i<count;i++){
   const p=ink[Math.floor(i*ink.length/count)]
   result[3*i]=(p%720-360)/155
   result[3*i+1]=(160-Math.floor(p/720))/155
   result[3*i+2]=Math.random()*.045
  }
  return result
 }
 const code=sample(()=>{
  c.font='bold 78px monospace'
  c.fillText('if (curious)',360,125)
  c.fillText('  build();',360,225)
 })
 const words=sample(()=>{
  c.font='italic 134px Georgia'
  c.fillText('What if?',360,201)
 })
 const knot=sample(()=>{
  c.lineWidth=3
  for(let i=0;i<16;i++){
   c.beginPath()
   for(let j=0;j<=200;j++){
    const a=j*Math.PI/100
    c.lineTo(360+220*Math.sin(2*a+i*.06),160+120*Math.cos(3*a-i*.08))
   }
   c.stroke()
  }
 })
 const idea=sample(()=>{
  c.lineWidth=9;c.lineCap='round'
  c.stroke(new Path2D('M322 227 C322 188 269 181 269 115 A91 91 0 1 1 451 115 C451 181 398 188 398 227 Z M327 252H393 M343 276H377 M360 225V153L327 120 M360 153L393 120'))
  for(let i=0;i<6;i++){
   const angle=(i%3-1)*.52+(i<3?0:Math.PI)
   c.beginPath()
   for(const radius of [122,164])c.lineTo(360+radius*Math.cos(angle),115+radius*Math.sin(angle))
   c.stroke()
  }
 })
 const nodes=[[65,177],[205,53],[202,254],[362,148],[502,48],[515,270],[655,129]]
 const network=sample(()=>{
  c.lineWidth=3
  for(const [a,b] of [[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[3,5],[4,6],[5,6],[1,4],[2,5]]){
   c.beginPath();c.moveTo(...nodes[a]);c.lineTo(...nodes[b]);c.stroke()
  }
  nodes.forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,i===3?29:15,0,Math.PI*2);c.fill()})
 })
 const g=new T.BufferGeometry(),attr=new T.BufferAttribute(points,3)
 g.setAttribute('position',attr)
 const cloud=new T.Points(g,new T.PointsMaterial({
  color:0x99c5ff,size:.036,transparent:true,depthWrite:false,blending:T.AdditiveBlending
 }))
 cloud.frustumCulled=false
 world.add(cloud)
 const spark=new T.Mesh(new T.SphereGeometry(.064,16,12),new T.MeshBasicMaterial({color:0xffda8e}))
 cloud.add(spark)
 const frames=[new Float32Array(points.length),code,words,knot,idea,network]
 let last=-1
 return (raw,beat,t,px,py)=>{
  cloud.visible=raw>1.28&&raw<5.5
  if(!cloud.visible)return 0
  const progress=smooth(raw,1.28,1.87)+smooth(beat,.15,.85)+smooth(beat,1.22,1.58)+smooth(beat,1.58,2)+smooth(beat,2.15,2.88)
  if(progress!==last){
   last=progress
   const index=Math.min(4,Math.floor(progress)),u=progress-index
   const from=frames[index],to=frames[index+1],scatter=4*u*(1-u)
   for(let j=0;j<points.length;j++){
    points[j]=from[j]+(to[j]-from[j])*u+scatter*Math.sin(j*78.233)*(index===0?1.15:.48)
   }
   attr.needsUpdate=true
  }
  const opacity=smooth(raw,1.28,1.66)*(1-smooth(raw,5.22,5.5))
  cloud.material.opacity=.7*opacity
  cloud.position.set(0,-.93+.045*Math.sin(t*1.45),.12)
  cloud.rotation.set(py*.18,px*.28,.025*Math.sin(t))
  const phase=(t*.65)%4
  const path=[0,1,3,5,6]
  const n=Math.floor(phase),q=smooth(phase%1,0,1)
  const [x,y]=nodes[path[n]], [x2,y2]=nodes[path[n+1]]
  spark.visible=beat>2.86
  spark.scale.setScalar(opacity*Math.sin(Math.PI*phase/4))
  spark.position.set((x+(x2-x)*q-360)/155,(160-y-(y2-y)*q)/155,.08)
  return opacity*(beat>2.86?spark.position.x*.31:.58*Math.sin(t*1.7))
 }
}
