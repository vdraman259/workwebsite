export function setupMusic(button,effects=false){
 let audio,timer,beat=0,chord
 const chords=[
  [50,57,60,65],[43,55,59,64],[48,55,59,62],[45,52,55,60],
  [41,53,57,60],[40,52,55,59],[50,53,57,64],[43,53,57,62]
 ]
 const bars=[0,1,2,3, 4,5,6,1, 2,5,4,7, 0,1,3,5,
             4,7,5,3, 6,1,2,5, 4,5,0,3, 6,7,2,3]
 function note(midi,delay,level,duration,attack=.12){
  const tone=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
  tone.frequency.value=440*2**((midi-69)/12)
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(level,t+attack)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  tone.connect(gain).connect(audio.destination)
  tone.start(t);tone.stop(t+duration)
 }
 function play(){
  chord=chords[bars[beat]]
  chord.forEach((pitch,i)=>note(pitch,i*.13,.034,4))
  if(beat%4===2)note(chord[1]+12,1.55,.012,2)
  if(beat%8===5)note(chord[2]+12,2.32,.009,1.7)
  beat=(beat+1)%bars.length
 }
 function stop(){
  clearInterval(timer)
  audio?.close()
  audio=null
  button.setAttribute('aria-pressed','false')
  button.textContent=effects?'♫ Sound off':'♫ Lo-fi'
 }
 button.setAttribute('aria-label',effects?'Sound':'Lo-fi music')
 button.onclick=()=>{
  if(audio)return stop()
  audio=new AudioContext()
  play()
  timer=setInterval(play,3100)
  button.setAttribute('aria-pressed','true')
  button.textContent=effects?'♫ Sound on':'Ⅱ Pause'
 }
 addEventListener('pagehide',stop)
 return event=>{
  if(!audio||!effects||document.hidden)return
  if(event==='burst')chord.slice(1).forEach((n,i)=>note(n+12,i*.065,.013,.65,.008))
  if(event==='flight')note(chord[0],0,.028,1.4,.42)
  if(event==='settle')note(chord[1]+12,0,.008,1.1,.09)
  if(event==='finish'){
   note(chord[1],0,.014,1.8,.15)
   note(chord[2]+12,.16,.009,1.5,.15)
  }
  if(event==='edit')note(chord[2]+12,0,.015,.23,.005)
 }
}
