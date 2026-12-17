// A reading window around each stop, with the same path in both directions.
// Pausing must never change the destination.
export function pathMotion(first,last){
 return target=>{
  if(target<=first||target>=last)return target
  const start=Math.floor(target)
  const u=Math.max(0,Math.min(1,(target-start-.12)/.76))
  return start+u*u*(3-2*u)
 }
}

export function worldCenter(index,flight,small){
 const home=small?.5:index%2?.255:.735
 return home+(index-flight)*(small?.42:.32)
}

// Keep the active logo, text and next destination together during tiny reversals.
export function milestone(position,current){
 return current>=0&&Math.abs(position-current)<.515?current:Math.round(position)
}
// The gallery owns the second half of the final scroll interval.
export function galleryMotion(progress){
 const ease=(start,end)=>{
  const u=Math.max(0,Math.min(1,(progress-start)/(end-start)))
  return u*u*(3-2*u)
 }
 return {
  arrival:ease(.5,.69),
  glance:ease(.1,.42)-ease(.62,.95),
  title:ease(.62,.9),
  link:ease(.72,.94),
  posters:[2,0,3,4,1,5].map(rank=>ease(.5+rank*.021,.82+rank*.021))
 }
}

