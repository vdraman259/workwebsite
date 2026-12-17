// The artwork uses a 600-unit viewBox. Sample curves once, not on every frame.
function along(path){
 const length=path.getTotalLength()
 return Array.from({length:121},(_,i)=>{
  const {x,y}=path.getPointAtLength(length*i/120)
  return {transform:`translate(${x}px,${y}px)`,opacity:Math.min(1,i/10,(120-i)/10)}
 })
}

function animateScene(svg){
 const animations=[]
 const one=selector=>svg.querySelector(selector)
 const each=(selector,fn)=>svg.querySelectorAll(selector).forEach(fn)
 function loop(node,frames,seconds,phase=0,easing='ease-in-out'){
  const animation=node.animate(frames,{
   duration:seconds*1000,iterations:Infinity,easing,delay:-phase*1000
  })
  animations.push(animation)
 }
 function swing(node,origin,from,to,duration){
  node.style.transformOrigin=origin
  loop(node,{rotate:[from,to,from]},duration,2)
 }
 if(one('#sweep')){
  swing(one('#sweep'),'300px 322px','-14deg','18deg',11)
  each('use[href="#sheet"]',(paper,i)=>{
   paper.style.transformBox='fill-box'
   paper.style.transformOrigin='center'
   loop(paper,{translate:['-9px 9px','12px -13px','-9px 9px'],rotate:['-9deg','12deg','-9deg']},9+i,i*2)
  })
 }else if(one('#birds')){
  loop(one('#birds'),{translate:['-44px 9px','45px -12px','-44px 9px']},15,3)
  const pages=one('#pages')
  pages.style.transformOrigin='300px 457px'
  loop(pages,{scale:['1 1','1 1.13','1 1']},9,2)
  each('#windows path',(windows,i)=>loop(windows,{opacity:[.18,1,1,.18]},10,3*i))
 }else if(one('#door')){
  loop(one('#door'),{opacity:[.18,.95,.18]},9,1)
  each('#lanterns circle',(node,i)=>loop(node,{opacity:[0,.64,0]},8+i,i*2))
 }else if(one('#signals')){
  each('use[href="#island"]',(node,i)=>loop(node,{translate:['0 -7px','0 7px','0 -7px']},9+i,3*i))
  const forward=along(one('#forward'))
  each('#signals circle',(node,i)=>loop(node,i===2?along(one('#return')):forward,10,i*4.5,'linear'))
 }else if(one('#cone')){
  // Move the clipping mask with the light, keeping the paths themselves fixed.
  each('use[href="#cone"]',node=>swing(node,'404px 207px','-13deg','26deg',12))
 }else if(one('#road')){
  loop(one('#traveller'),along(one('#road')),13,2,'linear')
 }
 return animations
}

export function setupPosterMotion(root){
 const stage=root.closest('#stage')
 const gallery=root.querySelector('.projects')
 const scenes=new Map()
 function emphasize(){
  const active=gallery.querySelector('.highlight')
  for(const [tile,animations] of scenes){
   const rate=!active?1:active===tile?1.65:.3
   for(const animation of animations)animation.updatePlaybackRate(rate)
  }
 }
 new MutationObserver(emphasize).observe(gallery,{subtree:true,attributes:true,attributeFilter:['class']})
 function sync(){
  const paused=root.hidden||document.hidden||stage.classList.contains('paused')||root.querySelector('dialog').open
  for(const animations of scenes.values()){
   for(const animation of animations){
    if(paused)animation.pause()
    else animation.play()
   }
  }
 }
 const observer=new MutationObserver(sync)
 observer.observe(root,{attributes:true,attributeFilter:['hidden']})
 observer.observe(stage,{attributes:true,attributeFilter:['class']})
 observer.observe(root.querySelector('dialog'),{attributes:true,attributeFilter:['open']})
 document.addEventListener('visibilitychange',sync)

 async function mount(image){
  const tile=image.parentElement
  const response=await fetch(image.src)
  if(!response.ok)return
  const doc=new DOMParser().parseFromString(await response.text(),'image/svg+xml')
  if(doc.documentElement.localName!=='svg')return
  // Each poster has its own gradient, mask and filter IDs.
  const host=document.createElement('span')
  host.setAttribute('aria-hidden','true')
  const svg=document.importNode(doc.documentElement,true)
  svg.style.cssText='display:block;width:100%;height:100%'
  host.attachShadow({mode:'open'}).append(svg)
  tile.append(host)
  const animations=animateScene(svg)
  if(!animations.length){host.remove();return}
  image.hidden=true
  scenes.set(tile,animations)
  emphasize()
  sync()
 }
 const visible=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return
  visible.disconnect()
  for(const image of gallery.querySelectorAll('img')){
   mount(image).catch(error=>console.warn('Using static poster:',image.alt,error))
  }
 })
 visible.observe(gallery)
}
