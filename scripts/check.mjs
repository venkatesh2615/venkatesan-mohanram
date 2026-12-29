import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
const ctx=await browser.newContext({reducedMotion:'reduce'})
const p=await ctx.newPage()
p.setDefaultTimeout(8500)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
try{
for(const name of ['index','echo','alloy','orbit']){
 await p.setViewportSize({width:1440,height:900})
 await p.goto((process.env.BASE||'http://127.0.0.1:5173')+'/'+(name==='index'?'':name))
 await p.evaluate(()=>document.fonts.ready)
 if(name==='index'){
 await p.getByText('Mobile',{exact:true}).click()
 await p.waitForFunction(()=>[...document.images].every(i=>i.naturalWidth&&i.src.includes('mobile')))
 await p.getByText('Desktop',{exact:true}).click()
 }else{
 const motion=p.locator('[data-motion]')
 console.log(name,await motion.evaluate(el=>el.outerHTML.slice(0,140)))
 await p.locator('[data-panel=work]').first().click()
 await p.locator('dialog[open]').waitFor()
 await p.keyboard.press('Escape')
 await p.locator('dialog').waitFor({state:'hidden'})
 await p.locator('#split,.a-pass,.next').click()
 assert.match(await p.locator('body').innerText(),/resume signal|planner|arbitermesh/i)
 }
 for(const [width,height] of [[1440,900],[768,1024],[390,844],[320,650]]){
 await p.setViewportSize({width,height})
 if(width===390||width===1440){
 const {violations}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()
 console.log(name,width,violations.map(v=>[v.id,v.nodes.map(n=>n.target.join()).join()]))
 }
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth)
 assert.ok(sw<=width,name+' overflow '+sw)
 }
 if(name!=='index'){
 await p.locator('[data-motion]').click()
 await p.waitForTimeout(450)
 await p.locator('[data-motion]').click()
 await p.locator('[data-panel=contact]').first().click()
 await p.locator('dialog[open]').waitFor()
 }
}
assert.deepEqual(errors,[])
console.log('Checks complete')
}finally{await browser.close()}

