import './shared.css'
import './compare.css'
const studies=[['Echo','Interrupt a voice signal and watch its threads find each other again.'],['Alloy','Pass a conversation from listener to planner to speaker.'],['Orbit','Move between projects and follow the sunrise across a planet.']]
document.querySelector('.grid').innerHTML=studies.map(([name,desc],i)=>`<a class="study" href="/${name.toLowerCase()}.html"><div class="preview"><img alt="" src="/previews/${name.toLowerCase()}-desktop.webp"></div><h2><small>0${i+1}</small>${name}<span>↗</span></h2><p>${desc}</p></a>`).join('')
const buttons=document.querySelectorAll('.switch button')
buttons.forEach((b,i)=>b.onclick=()=>{
 buttons.forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
 document.body.classList.toggle('phone',!!i)
 document.querySelectorAll('img').forEach((img,j)=>img.src='/previews/'+studies[j][0].toLowerCase()+'-'+(i?'mobile':'desktop')+'.webp')
})
