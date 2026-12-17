const f=document.querySelector('#film').getContext('2d')
const steps=[...document.querySelectorAll('#steps button')]
const stage=document.querySelector('#stage'),action=document.querySelector('#action')
const titles=['It started with <i>a pen.</i>','Then I wrote <i>for machines.</i>','Then I wrote <i>about them.</i>','Now I teach them <i>to edit.</i>']
const labels=['A notebook by a rainy window. Turn the page','Code appearing on a laptop. Turn the page','A Meesho engineering story about image compression. Turn the page','Illustrative editing exercise. Click to shorten the email without changing the deadline']
const clamp=x=>Math.min(1,Math.max(0,x))
let chapter=-1,edited=false,position=0
function box(x,y,w,h,color,r=6){
 f.fillStyle=color;f.beginPath();f.roundRect(x,y,w,h,r);f.fill()
}
function words(text,x,y,font,color='#202234'){
 f.fillStyle=color;f.font=font;f.fillText(text,x,y)
}
function surface(alpha,scale,y,render){
 if(alpha<=0)return
 f.save();f.globalAlpha=alpha;f.translate(650,y);f.scale(scale,scale);render();f.restore()
}
function laptop(t){
 box(-316,-207,632,345,'#101624',16)
 box(-304,-194,608,320,'#18243b')
 for(let i=0;i<3;i++)box(-282+i*16,-176,9,9,['#ee9684','#ffd994','#76cfaa'][i])
 words('Wipro  /  2017','105',-165,'16px monospace','#b5c5e1')
 const code=['function renderPage(items) {','  const view = items.map(item =>','    createElement(item)','  )','  return view','}']
 code.forEach((s,j)=>{
  words(s.slice(0,Math.floor(clamp(t*6-j)*s.length)),-269,-106+j*36,'22px monospace',['#acbfff','#fedb99','#97e8c2'][j%3])
 })
 box(-363,136,726,77,'#999fae',10)
 for(let j=0;j<3;j++)for(let k=0;k<14;k++)box(-340+k*49,143+j*22,44,17,Math.floor(t*41)===j*14+k?'#5578ff':'#303340',3)
}
function spread(){
 box(-310,-215,620,430,'#f9f7ee',2)
 words('MEESHO   /   ENGINEERING',-275,-173,'bold 16px monospace','#254fe6')
 box(-275,-154,550,1,'#aab2cc')
 words('Ten million images,',-275,-92,'51px Georgia')
 words('a fraction of a second.',-275,-36,'italic 51px Georgia','#254fe6')
 for(let i=0;i<12;i++){
  const x=-275+i%6*93,y=-4+Math.floor(i/6)*83
  box(x,y,84,74,['#ddbb93','#bdceea','#8daca0','#eda89a'][i%4],2)
  f.save();f.translate(x+42,y+38);f.rotate(Math.sin(i)*.2)
  f.fillStyle=['#253765','#f9f6e9','#b44944'][i%3]
  f.fill(new Path2D('M-10 -25 Q0 -13 10 -25L31 -14L23 1L16 -4L18 23H-18L-16 -4L-23 1L-31 -14Z'))
  f.restore()
 }
 words('Image optimization with WebP',-275,190,'16px monospace')
}
function editorial(){
 box(-315,-204,630,408,'#fafaf8',10)
 words('AVALARA    /    EDITORIAL RULE',-280,-157,'16px monospace','#254fe6')
 words('Shorten the copy. Keep the facts.',-280,-101,'34px Georgia')
 box(-280,-71,560,151,'#e5ebfa')
 if(!edited){
  words('Please be advised that you must',-254,-15,'29px Georgia')
  words('submit the form by Friday.',-254,32,'29px Georgia')
 }else{
  words('Submit the form',-254,-10,'34px Georgia')
  box(-254,8,151,42,'#c5d4ff')
  words('by Friday.',-249,40,'italic 34px Georgia','#254fe6')
 }
 words(edited?'✓ Deadline preserved · Friday':'Sample email · illustrative edit',-280,140,'17px monospace')
 box(102,111,178,50,'#254fe6',25)
 words(edited?'Undo edit ↺':'Try edit →',140,143,'18px Arial','#fff')
}
function render(){
 const p=position,idx=Math.min(3,Math.floor(p+.43))
 if(chapter!==idx){
  chapter=idx
  document.querySelector('h1').innerHTML=titles[idx]
  steps.forEach((b,j)=>b.setAttribute('aria-current',j===idx))
  stage.classList.toggle('done',idx===3)
  action.textContent=['Scroll to turn the page ↓','From code to copy ↓','From copy to AI ↓'][idx]||''
  scene.ariaLabel=labels[idx]
 }
 const scale=Math.min(1,scene.clientWidth/scene.clientHeight*.62)
 f.setTransform(2,0,0,2,0,0);f.clearRect(0,0,1300,500)
 const t=clamp(p*1.5)
 box(0,0,1300,500,`rgba(10,20,46,${.51*t})`,0)
 surface(4*t*(1-t),.12+.64*t,447-t*195,()=>{
  f.translate(910*(1-t),0)
  box(-270,-160,540,320,'#ffe7b3')
  for(let i=0;i<9;i++)box(-220,-118+i*29,400-i%3*56,3,'#946950')
 })
 const a=clamp((p-1.1)*1.6),b=clamp((p-2.1)*1.6)
 surface(t*(1-a),scale*(.62+.38*t-.2*a),250+220*(1-t),()=>laptop(clamp((p-.25)*1.45)))
 surface(a*(1-b),scale*(.75+.25*a),250+180*(1-a)-80*b,spread)
 surface(b,scale,250+100*(1-b),editorial)
}
function sync(){
 position=3*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 if(still.matches)position=Math.round(position)
 render()
}
function go(i){window.scrollTo({top:i*(document.documentElement.scrollHeight-innerHeight)/3,behavior:still.matches?'instant':'smooth'})}
steps.forEach((btn,i)=>btn.onclick=()=>go(i))
action.onclick=()=>go(chapter+1)
scene.onclick=()=>{
 if(chapter!==3)return go(chapter+1)
 edited=!edited;render()
 scene.ariaLabel=edited?'Submit the form by Friday. Undo edit':labels[3]
}
addEventListener('scroll',sync,{passive:true})
addEventListener('resize',sync)
sync()
