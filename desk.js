const scene=document.querySelector('#scene'),c=scene.querySelector('canvas').getContext('2d')
c.scale(2,2)
let seed=1
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(coords,color,width=1){
 c.beginPath()
 for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function path(d,color){c.fillStyle=color;c.fill(new Path2D(d))}
function oval(x,y,w,h,color,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function shade(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function halo(x,y,r,color){
 rect(x-r,y-r,2*r,2*r,shade(c.createRadialGradient(x,y,0,x,y,r),[color,'#ffc26700']))
}
function palm(x,y,h){
 c.save();c.translate(x,y);c.scale(h/200,h/200)
 const ink='#0e2336'
 path('M-6 0 Q-12 -120 28 -200 Q-1 -116 6 0',ink)
 for(let k=0;k<13;k++){
 const dir=k%2?-1:1,dx=dir*(45+rand()*88),dy=-80+rand()*155
 for(let j=0;j<66;j++){
 const t=j/66,a=28+t*dx,b=-200+dy*t-95*t*(1-t)
 line([a,b,a+dir*14,b+8,a+dir*(14+rand()*9),b+Math.sin(t*3)*rand()*32+13],ink,1.8)
 }
 }
 c.restore()
}
function drawDesk(lit){
 seed=683
 rect(0,0,1300,500,shade(c.createLinearGradient(0,0,0,360),['#283e68','#758cb3','#e7b9a5','#6881a0']))
 for(let i=0;i<450;i++)oval(rand()*1300,rand()*185,rand()*210,rand()*14,'#23345709')
 for(let layer=0;layer<5;layer++){
 const col=['#8191aa','#647c9f','#465f84','#294468','#17314e'][layer]
 for(let x=0;x<1300;x++){
 const y=166+layer*45+24*Math.sin(x/120+layer*2)+12*Math.sin(x/55+layer)-rand()*layer*4
 rect(x,y,2,420-y,col)
 if(layer>0&&rand()<.11){
 const w=6+rand()*22,b=y-12*rand()
 rect(x,b,w,25,col)
 for(let j=2;j<w;j+=5)if(rand()<.28){
 rect(x+j,b+3,2,2,'#ffe2a8');halo(x+j,b+4,8,'#ffb54977')
 }
 }
 }
 }
 palm(203,420,264);palm(1184,418,220);palm(329,418,135)
 for(let i=0;i<7600;i++){
 const x=rand()*1300,y=rand()*400,r=rand()**5*1.6+.25
 oval(x,y,r,r*1.4,'#0d21484a')
 oval(x,y+r*.7,r*.75,r*.5,'#e2edff88')
 if(rand()<.025)line([x,y,x+1,y-22-rand()*60],'#c3deff33',.8)
 }
 for(const x of [66,387,945,1235]){
 rect(x,0,16,400,'#101b30');rect(x+16,0,3,400,'#46516a')
 }
 rect(0,364,1300,32,'#10182b');rect(0,365,1300,3,'#55617a')
 rect(0,392,1300,108,shade(c.createLinearGradient(0,0,1300,0),['#13192a','#574247','#90604c','#252032']))
 for(let j=0;j<900;j++)rect(rand()*1300,392+rand()*108,rand()*226,rand()*1.2,'#160f2840')
 // Foreground foliage
 for(let i=0;i<36;i++){
 const x=rand()*290-62,y=rand()*360-30
 line([52,440,x,y],'#0b1622',4)
 oval(x,y,22+rand()*18,80,'#0a1826',Math.atan2(52-x,y-440))
 }
 for(let i=0;i<4;i++){
 const x=1180+rand()*23,y=437-i*24
 rect(x,y,210,24,['#402536','#131b2d','#815043','#222032'][i])
 rect(x+8,y+4,210,15,'#988270')
 }
 // Lamp and desk light
 oval(1050,418,92,13,'#1b1520')
 line([1050,414,1122,125,925,65],'#161724',15)
 line([1045,409,1116,131,925,70],'#83644c',2)
 oval(1122,125,17,17,'#191725');oval(1122,125,7,7,'#a5754e')
 if(lit){
 halo(809,415,346,'#ffae43ba')
 path('M767 109L919 161L986 451L419 451Z',shade(c.createLinearGradient(0,130,0,455),['#ffcd7866','#ffd78316','#ffc66700']))
 }
 c.save();c.translate(864,140);c.rotate(.38)
 rect(-26,-98,52,44,'#191827')
 path('M-102 0Q-95 -82 0 -79Q92 -82 102 0Z',shade(c.createLinearGradient(-100,0,102,0),['#664339','#392731','#121727','#151325']))
 oval(0,0,102,13,lit?'#ffde8d':'#53464b')
 if(lit){oval(0,1,55,12,'#fffce4');halo(0,4,200,'#ffb53294')}
 c.restore()
 // Mug
 oval(481,442,82,9,'#1a153688')
 oval(447,396,27,28,'#241d2a');oval(447,396,18,19,'#433849')
 path('M446 360L534 360L526 431Q494 450 455 431Z',shade(c.createLinearGradient(447,0,534,0),['#282336','#61474a','#edaa61']))
 oval(490,360,44,9,'#f4c990');oval(490,361,40,6,'#2c1720')
 // Open book
 path('M618 404L893 404L986 482L539 482Z','#32212a')
 for(let j=5;j>=0;j--){
 c.save();c.translate(0,j)
 path('M619 401Q686 390 758 408L760 474Q670 454 547 474Z',j?'#b19272':'#f2d3a3')
 path('M758 408Q817 392 899 401L978 474Q854 457 760 474Z',j?'#c79c70':'#ffe7b3')
 c.restore()
 }
 for(let j=0;j<9;j++){
 let x=631-j*6
 for(let k=0;k<43;k++){
 const y=407+j*6+Math.sin(k/14+3.8)*3
 line([x,y,x+2,y-rand()*3,x+3,y],'#695052',.8);x+=3+rand()
 if(x>735)break
 }
 }
 line([805,454,909,421],'#322235',7);line([805,454,791,459],'#b78241',3)
 if(!lit)rect(0,0,1300,500,'#07153766')
 const pixels=c.getImageData(0,0,2600,1000)
 for(let i=0;i<pixels.data.length;i+=4){
 const noise=rand()*18-9
 for(let j=0;j<3;j++)pixels.data[i+j]+=noise
 }
 c.putImageData(pixels,0,0)
}
drawDesk(true)
scene.onclick=()=>{
 const on=scene.getAttribute('aria-pressed')!=='true'
 scene.setAttribute('aria-pressed',on);drawDesk(on)
}
const rain=document.querySelector('#rain').getContext('2d')
const drops=Array.from({length:150},()=>[rand()*1300,rand()*420,rand()*0.15+.1])
const still=matchMedia('(prefers-reduced-motion: reduce)')
function drizzle(time){
 rain.clearRect(0,0,1300,500)
 if(!still.matches){
 rain.beginPath()
 for(const [x,y,s] of drops){
 const py=(y+time*s)%386-24
 rain.moveTo(x,py);rain.lineTo(x-2,py+80*s)
 }
 rain.strokeStyle='#e4f0ff40';rain.stroke()
 for(let j=0;j<3;j++){
 const a=time/1050+j
 rain.beginPath();rain.moveTo(478+10*j,351)
 rain.bezierCurveTo(490+18*Math.sin(a),327,463+25*Math.cos(a),302,480+14*j,280)
 rain.strokeStyle='#fff5ce44';rain.stroke()
 }
 }
 requestAnimationFrame(drizzle)
}
requestAnimationFrame(drizzle)
