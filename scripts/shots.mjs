import {chromium} from 'playwright'
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
await mkdir('.local',{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage()
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))})
for(const [width,height,id] of [[1440,900,'desktop'],[390,844,'mobile']]){
 await p.setViewportSize({width,height})
 await p.goto(process.env.BASE||'http://127.0.0.1:5184/')
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(2100)
 console.log(id,await p.evaluate(()=>[document.body.className,document.querySelector('#sky').width,document.documentElement.scrollWidth,document.querySelector('.hero').offsetHeight]))
 const shot=await p.screenshot({path:'.local/'+id+'.png'})
 await sharp(shot).resize(width>500?840:302).png().toFile('.local/'+id+'-small.png')
 await p.locator('.motion').click()
 await sharp(await p.screenshot({fullPage:true})).resize(width>500?410:170).png().toFile('.local/'+id+'-full.png')
}
}finally{await b.close()}
