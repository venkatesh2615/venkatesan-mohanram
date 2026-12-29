import {chromium} from 'playwright'
import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'
await mkdir('.local',{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader','--no-sandbox']})
try{
const page=await browser.newPage()
page.on('pageerror',e=>console.error(e))
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,450))})
for(const name of process.argv.slice(2))for(const [width,height,size] of [[1440,900,'desktop'],[390,844,'mobile']]){
 await page.setViewportSize({width,height})
 await page.goto((process.env.BASE||'http://127.0.0.1:5173')+'/'+name+'.html')
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(1100)
 const shot=await page.screenshot({timeout:20000})
 const id=name+'-'+size
 await sharp(shot).webp({quality:91}).toFile('public/previews/'+id+'.webp')
 await sharp(shot).resize(width>500?780:270).png().toFile('.local/'+id+'.png')
 if(name==='echo'&&width===1440)await sharp(shot).extract({left:602,top:90,width:755,height:630}).webp({quality:90}).toFile('public/previews/signal.webp')
 console.log(id,await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('canvas')?.width]))
}
}finally{await browser.close()}
