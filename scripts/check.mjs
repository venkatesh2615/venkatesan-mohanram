import {chromium} from 'playwright'
import {AxeBuilder} from '@axe-core/playwright'
import assert from 'node:assert/strict'
const base=process.env.BASE||'http://127.0.0.1:5184/'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--enable-unsafe-swiftshader']})
try{
const c=await b.newContext({reducedMotion:'reduce'})
const p=await c.newPage()
p.setDefaultTimeout(12000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
await p.goto(base)
await p.waitForSelector('#nodes button')
await p.evaluate(()=>document.fonts.ready)
assert.ok(await p.locator('body.still').count())
await p.locator('.motion').click()
await p.waitForTimeout(500)
await p.locator('.motion').click()
for(const [width,height] of [[1440,900],[1024,768],[820,1180],[768,1024],[390,844],[320,640],[667,375]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(200)
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth)
 console.log(width,sw)
 if(sw>width)errors.push('overflow '+width)
 if(width===390||width===1440){
 const {violations}=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()
 for(const v of violations)errors.push([v.id,v.nodes.map(n=>n.target.join())])
 }
}
await p.locator('.menu').click()
await p.getByRole('link',{name:'Experience',exact:true}).click()
assert.equal(new URL(p.url()).hash,'#experience')
for(const name of ['AWS','Azure','Voice','Chat','Retrieval','Agents']){
 const btn=p.locator('#nodes').getByRole('button',{name,exact:true})
 await btn.click()
 assert.equal(await btn.getAttribute('aria-pressed'),'true')
}
await p.locator('.step button').last().click()
assert.equal(await p.locator('#role').innerText(),'Conversational AI')
const pdf=await c.request.get(new URL('/Venkatesan-Mohanram.pdf',base).href)
assert.equal((await pdf.body()).subarray(0,4).toString(),'%PDF')
console.log('webgl',await p.evaluate(()=>[document.querySelector('#sky').width,document.body.className]))
assert.deepEqual(errors,[])
console.log('PASS')
}finally{await b.close()}
