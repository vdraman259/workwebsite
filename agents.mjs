const agents=[
 {
  name:'Nurture',
  role:'I built the Nurture Agent to review an entire email sequence against brand guidelines. Seeing the emails together makes repetition easier to spot.',
  examples:[
   ['Repeated calls to action','Day 1 · Create your workspace.\n\nDay 3 · Set up your workspace.\n\nDay 5 · Invite a teammate.',
    'Day 1 · Create your workspace.\n\nDay 3 · Add your first project.\n\nDay 5 · Invite a teammate.\n\nCheck that adding a project is the right next step.'],
   ['Inconsistent tone','Day 1 · Welcome to your workspace.\n\nDay 3 · UNLOCK YOUR POTENTIAL NOW!\n\nDay 5 · Try your first report.',
    'Day 1 · Welcome to your workspace.\n\nDay 3 · Add data to your workspace.\n\nDay 5 · Try your first report.\n\nThe middle email now gives a concrete next step.']
  ],
  rules:['Read the sequence in send order, with the audience and brand guidelines in view.','Give each email a distinct job.','Keep approved product language intact. Flag uncertain steps for review.','Ask the writer which suggestions fit the customer journey.']
 },
 {
  name:'Writing',
  role:'I built Glean skills to diagnose copy, suggest cuts, rewrite passages and propose subject lines. I added a safeguard against changing factual or compliance claims.',
  rules:['Start with the original email and the action the reader needs to take.','Cut the preamble without losing the instruction.','Treat deadlines and obligations as protected information.','Show the writer what changed so they can check the meaning.']
 },
 {
  name:'Performance',
  role:'I built an agent to compare email reports with past performance and suggest what to test next.',
  examples:[
   ['Fewer opens','Open rate · 23%\nPast average · 31%\n\nSubject · Your monthly update',
    'Test a more specific subject line: “Your May report is ready”.\n\nKeep the audience and send time consistent. The drop alone can’t tell us what caused it.'],
   ['Fewer clicks','Click rate · 2%\nPast average · 4%\n\nButton · Learn more',
    'Test “View your report” against “Learn more”.\n\nCheck that both buttons lead to the same report before comparing clicks.']
  ],
  rules:['Compare similar campaigns and audiences.','Connect each recommendation to a specific metric.','Separate an observed change from a possible cause.','Use the next test result to revisit the recommendation.']
 },
 {
  name:'Routing',
  role:'I built a Glean agent that screens welcome email requests against three qualifying criteria and four disqualifiers, then routes them to one of four teams.',
  examples:[
   ['New customer welcome','“New customers need help setting up their first workspace.”',
    'Suggest lifecycle marketing.\n\nThe request is for a new customer’s first steps after signup.'],
   ['Account access','“A customer can’t sign in. Can we send another welcome email?”',
    'Suggest customer support.\n\nThe word “welcome” is misleading here. The customer needs account access.'],
   ['Missing audience','“Can we send a getting-started email?”','Ask who will receive it and what triggered the request before assigning a team.']
  ],
  rules:['Identify the audience, trigger and requested action.','Explain why a request belongs with a particular team.','Check exclusions before recommending a destination.','Review misrouted examples with the receiving team.']
 },
 {
  name:'Daily report',
  role:'I built an agent that automatically gathers my activity and turns it into a daily work summary.',
  examples:[
   ['Review pending','09:10 · Revised welcome email\n11:20 · Updated draft\n14:05 · Requested review',
    'Revised the welcome email and sent it for review.\n\nPending · Reviewer feedback.'],
   ['Review complete','09:10 · Revised welcome email\n14:05 · Requested review\n16:30 · Received approval',
    'Revised the welcome email and received approval.\n\nNo send recorded.']
  ],
  rules:['Group the day’s activity by task.','Combine repeated edits into one useful update.','Distinguish approval from publication.','Check the summary for missing work before sharing it.']
 }
]

export function mountAgents(article,title,editorDemo,editor){
 article.innerHTML=`<h2>${title}</h2>
 <p>I built Glean agents and writing skills at Avalara to help marketers review email sequences, interpret campaign reports and route requests.</p>
 <p>A writer can cut a sentence. Moving a deadline is a different decision. That distinction shaped the framework I developed for deciding what an agent needs to know, what it can change and when a person should step in.</p>
 <h3>Meet the agents</h3>
 <div class="agent-picker" role="group" aria-label="Choose an agent">${agents.map(a=>`<button>${a.name}</button>`).join('')}</div>
 <p id="agent-role" aria-live="polite"></p>
 <div id="agent-sample"></div>
 <h3>How I build AI agents</h3>
 <p>These examples show how I apply my four principles to <strong id="agent-name"></strong>.</p>
 <div class="agent-rules"></div>
 <h3>Helping others use Glean</h3>
 <p>I also trained colleagues to use Glean. One useful distinction for writers: ask for a diagnosis first. You can decide which problems are worth fixing before asking for a rewrite.</p>`
 const buttons=article.querySelectorAll('.agent-picker button')
 const sample=article.querySelector('#agent-sample')
 function select(agent){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',agents[i]===agent))
  article.querySelector('#agent-role').textContent=agent.role
  article.querySelector('#agent-name').textContent=agent.name
  article.querySelector('.agent-rules').innerHTML=agent.rules.map((rule,i)=>
   `<details ${i===0?'open':''}><summary>${['Context','Quality','Governance','Feedback'][i]}</summary><p>${rule}</p></details>`).join('')
  if(!agent.examples){
   sample.innerHTML=editorDemo
   editor()
   return
  }
  sample.innerHTML=`<div class="demo"><small>Illustrative reconstruction · Fictional inputs and sample outputs, not a live Glean agent</small>
   <label>Choose a scenario<select>${agent.examples.map(([name])=>`<option>${name}</option>`).join('')}</select></label>
   <div class="agent-example"><section><small>Input</small><p></p></section><section><small>Sample output</small><p></p></section></div></div>`
  const picker=sample.querySelector('select')
  const [input,output]=sample.querySelectorAll('p')
  output.setAttribute('aria-live','polite')
  picker.onchange=()=>{
   const [,before,after]=agent.examples[picker.selectedIndex]
   input.textContent=before
   output.textContent=after
  }
  picker.onchange()
 }
 buttons.forEach((button,i)=>button.onclick=()=>select(agents[i]))
 select(agents[0])
}
