import './shared.css'
const panels={
 work:['Selected work',`<h3>PanelCoach</h3><p>Practise an interview, revisit a gap using your own study material and try again. A multilingual learning platform built with Sarvam AI.</p><a href="https://sarvam-panelcoach.pages.dev/">Try PanelCoach ↗</a> <a href="https://github.com/venkatesh2615/panelcoach-skills-sarvam">Source ↗</a><h3>ArbiterMesh</h3><p>A multi-agent negotiation prototype that compares offers across several conditions and traces how a decision was reached.</p><a href="https://github.com/venkatesh2615/arbitermesh">Explore code ↗</a>`],
 about:['Venkatesan Mohanram',`<p>I’m an AI Engineering Lead based in Chennai, India. I build voice agents that recover from interruptions and retrieval systems that connect answers to evidence.</p><h3>Cognizant · 2021–present</h3><p>I’ve helped bring 10+ agents into production, including five real-time voice agents, and mentored 25+ engineers and trainees.</p><h3>AIT Resource India · 2019–2021</h3><p>I built and maintained over 100 Python automation and data extraction pipelines.</p><button data-panel="work">See selected work →</button>`],
 contact:['Get in touch',`<p>Interested in voice AI, enterprise search or building reliable agents? Connect with me on LinkedIn or explore my projects on GitHub.</p><a href="https://www.linkedin.com/in/venkatesan-mohanram/">LinkedIn ↗</a> <a href="https://github.com/venkatesh2615">GitHub ↗</a>`]
}
const d=document.createElement('dialog')
d.className='vm-dialog'
d.setAttribute('aria-labelledby','vm-title')
document.body.append(d)
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-panel]')
 if(!trigger)return
 const p=panels[trigger.dataset.panel];if(!p)return
 e.preventDefault()
 d.innerHTML=`<button class="vm-close" aria-label="Close">×</button><h2 id="vm-title">${p[0]}</h2>${p[1]}`
 d.querySelector('button').onclick=()=>d.close()
 if(!d.open)d.showModal()
 d.querySelector('button').focus()
})
d.addEventListener('click',e=>{if(e.target===d&&!d.matches(':hover'))d.close()})
