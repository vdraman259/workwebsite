export const library=[
 ['onboarding','Untangling customer onboarding','customer journey|lifecycle|onboarding|activation|customer experience|journey mapping|ux writing'],
 ['ai-editor','AI agents for marketing teams','ai|agent|llm|evaluation|guardrail|generative|automation|editorial|prompt|glean'],
 ['knowledge-architecture','One content hub for 7 products','architecture|taxonomy|governance|metadata|knowledge|content model|cms|enablement|training|content operations|content systems'],
 ['process-mining','Explaining process mining','search|seo|process mining|b2b|organic|content marketing|website'],
 ['engineering-stories','Telling engineering stories','developer|technical|engineering|storytelling|writing|technical communication|creative'],
 ['buyer-research','One product, four buyers','persona|customer research|messaging|segmentation|apac|positioning|product marketing|audience|buyer']
].map(([slug,title,terms])=>({slug,title,terms:terms.split('|')}))

// Order is editorial: the first example sets the opening artwork.
export const views={
 all:['I think in systems.<br>I tell stories.<br><i>I build with AI.</i>',[1,0,2,4,5,3]],
 creative:['I tell stories about<br><i>how things work.</i>',[4,3,5,0]],
 ai:['What should an<br>AI editor <i>leave alone?</i>',[1,2,0]],
 systems:['I design how<br>information <i>fits together.</i>',[2,0,5,3]],
 'creative-ai':['Where writing<br>meets <i>AI.</i>',[1,4,5,3]],
 'creative-systems':['One message.<br><i>Different readers.</i>',[5,0,4,3,2]],
 'ai-systems':['The rules behind<br><i>an AI editor.</i>',[1,2,0,5]]
}
export const lenses=['creative','ai','systems']
export function collection(params){
 const key=params.get('lens')
 const lens=Object.hasOwn(views,key)?key:'all'
 const picks=[...new Set((params.get('picks')||'').split(',').map(slug=>library.findIndex(p=>p.slug===slug)).filter(i=>i>=0))]
 return {lens,order:picks.length?picks:views[lens][1],custom:!!picks.length}
}
export function recommend(text){
 const words=' '+text.toLowerCase().replace(/[^a-z0-9]+/g,' ')+' '
 return library.map(({terms},i)=>({i,hits:terms.filter(term=>words.includes(` ${term} `)||words.includes(` ${term}s `))}))
  .sort((a,b)=>b.hits.length-a.hits.length)
}
export function changedFacts(source,revision){
 const facts=text=>(text.toLowerCase().match(/\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|today|tomorrow|must|may|not|never|before|after|by|until|required|optional)\b|[$€£]?\d+(?:[.,:]\d+)*(?:\s?[ap]m\b|%)?/g)||[]).map(s=>s.replace(/\s/g,''))
 const remaining=facts(revision),removed=[]
 for(const token of facts(source)){
  const i=remaining.indexOf(token)
  if(i<0)removed.push(token)
  else remaining.splice(i,1)
 }
 return {removed,added:remaining}
}
