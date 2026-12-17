import {setupPosterMotion} from './poster-motion.js?v=selected'

export function setupShowcase(root,workURL,inspect){
 const poster=new URLSearchParams(location.search).get('poster')
 if(['glass','type','sky'].includes(poster)){
  root.querySelector('.editor img').src=`proof/${poster}.svg`
  root.dataset.preview=poster
 }
 root.querySelector('#allWork').href=workURL
 for(const link of root.querySelectorAll('a[href^="#"]'))link.href=workURL+link.hash
  const gallery=root.querySelector('.projects')
 const dialog=root.querySelector('dialog')
 const preview=dialog.querySelector('#project-preview')
 const pilot=dialog.querySelector('#pilot')
 const compact=matchMedia('(hover:none), (max-width:760px), (max-height:640px)')
 function showDetails(tile){
  const isPilot=tile.classList.contains('automation')
  preview.hidden=isPilot
  pilot.hidden=!isPilot
  dialog.setAttribute('aria-labelledby',isPilot?'pilot-title':'project-title')
  if(!isPilot){
   preview.querySelector('h2').textContent=tile.querySelector('img').alt
   preview.querySelector('p').textContent=tile.querySelector('.summary').textContent
   preview.querySelector('a').href=tile.href
  }
  dialog.showModal()
 }
 let hovered=null,focused=null
 function highlight(){
  const active=focused||hovered
  for(const tile of gallery.children)tile.classList.toggle('highlight',tile===active)
  if(!active)return inspect(null)
  const {left,width}=active.getBoundingClientRect()
  inspect((left+width/2)/innerWidth*2-1)
 }
 for(const tile of gallery.children){
  const summary=tile.querySelector('.summary')
  tile.setAttribute('aria-describedby',summary.id)
  tile.setAttribute('aria-label',tile.querySelector('img').alt)
  tile.onpointerenter=event=>{
   if(event.pointerType==='touch')return
   hovered=tile
   highlight()
  }
  tile.onpointerleave=()=>{hovered=null;highlight()}
  tile.onfocus=()=>{if(tile.matches(':focus-visible')){focused=tile;highlight()}}
  tile.onblur=()=>{focused=null;highlight()}
  tile.onclick=event=>{
   if(tile.href){
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
    if(!compact.matches&&event.pointerType!=='touch'&&tile.clientWidth>=174)return
   }
   event.preventDefault()
   showDetails(tile)
  }
 }
 gallery.onkeydown=event=>{
  if(event.key==='Escape'){focused=hovered=null;highlight()}
 }
 setupPosterMotion(root)
}
