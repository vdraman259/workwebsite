const panel=document.createElement('dialog')
panel.id='reach'
panel.setAttribute('aria-labelledby','reach-title')
panel.innerHTML=`<form method="dialog"><button>Close ×</button></form>
 <h2 id="reach-title">Contact Raman</h2>
 <a href="mailto:vdraman259@gmail.com">vdraman259@gmail.com</a>
 <div><button type="button">Copy email</button> · <a href="https://www.linkedin.com/in/r-namboodiripad/">LinkedIn</a> · <a href="https://x.com/r_namboodiripad">X</a></div>
 <span role="status"></span>`
const style=document.createElement('style')
style.textContent=`
#reach{position:fixed;inset:0;margin:auto;padding:24px;width:min(92vw,410px);height:fit-content;background:#fafaf8;color:#171922;border:1px solid #8995b155;border-radius:14px;font:16px/1.5 Arial}
body:has(#stage) #reach{background:#10162b;color:white}
#reach::backdrop{background:#070a18b8}
#reach form{text-align:right}
#reach h2{font:normal 34px Georgia;letter-spacing:-.03em;margin:18px 0 12px}
#reach>a,#reach button,#reach div a{color:var(--blue,#abc4ff);text-decoration:underline;text-underline-offset:4px;display:inline-block;padding:9px 0}
#reach>a{font-size:clamp(16px,5vw,22px)}
#reach [role=status]{display:block;min-height:24px;font-size:14px}`
document.head.append(style)
document.body.append(panel)
document.addEventListener('click',event=>{
 if(!event.target.closest('[data-contact]')||event.metaKey||event.ctrlKey)return
 event.preventDefault()
 panel.querySelector('[role=status]').textContent=''
 panel.showModal()
})
panel.querySelector('div button').onclick=async()=>{
 const email=panel.querySelector('a')
 const status=panel.querySelector('[role=status]')
 try{
  await navigator.clipboard.writeText(email.textContent)
  status.textContent='Email address copied'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(email)
  getSelection().removeAllRanges()
  getSelection().addRange(range)
  status.textContent='Address selected. Use your copy shortcut.'
 }
}
