import './shared.js'
import * as THREE from 'three'

const $ = sel => document.querySelector(sel)
const canvas = $('#cosmos'), motion = $('[data-motion]')
const nodes = [$('.first'),$('.second')]
const projects = [
  ['PanelCoach','https://sarvam-panelcoach.pages.dev','Multilingual interview practice with AI coaching.'],
  ['ArbiterMesh','https://github.com/venkatesh2615/arbitermesh','Multi-agent negotiation and procurement.']
]
let selected = 0
function select(i){
  selected=i
  nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(i===j)))
  const [name,href,desc]=projects[i]
  $('.index').textContent='Selected work  /  0'+(i+1)
  $('.destination').textContent=name+' ↗'
  $('.destination').href=href
  $('.summary').textContent=desc
  if(paused || !renderer) {target=selected; draw()}
}
nodes.forEach((n,j)=>n.onclick=()=>select(j))
for(const el of document.querySelectorAll('.switch button')) el.onclick=()=> select(1-selected)

// Orthographic ray intersections with a rotating globe. Fog, foreshortening,
// cloud beds and night lights share the same surface coordinates.
const fragmentShader = `
uniform vec2 screenSize, pointer;
uniform float elapsed, focus;
uniform sampler2D grains;
varying vec2 pos;
float noise(vec2 p) {
 vec2 u = fract(p); u = u*u*(3.-2.*u);
 return texture2D(grains, (floor(p)+u+.5)/512.).r;
}
float layers(vec2 p){
 mat2 rot=mat2(1.69,1.24,-1.24,1.69);
 float v=0.;
 float f=.49;
 for(int i=0;i<7;i++){
   v+=noise(p)*f;
   p=rot*p+vec2(12.,-3.);
   f*=.515;
 }
 return v;
}
vec3 sky(vec2 p){
 vec2 coord=p+pointer*.012;
 vec3 c=vec3(.008,.019,.049);
 float neb=layers(coord*vec2(4.,12.)+vec2(3.,5.));
 float band=exp(-abs(coord.y-.68+coord.x*.25)*4.);
 c+=vec3(.056,.116,.24)*band*neb*neb*2.;
 for(int i=0;i<3;i++){
   float fi=float(i);
   vec2 grid=(coord+vec2(elapsed*.00043,pointer.y*.005)*fi)*(24.+fi*52.);
   vec4 rnd=texture2D(grains,(floor(grid)+.5)/512.);
   float r=length(fract(grid)-(.12+.76*rnd.gb));
   float brightness=smoothstep(.82,.99,rnd.x)*(.73+.22*sin(elapsed*1.9+rnd.y*34.));
   c+=vec3(.8,.89,1.)*brightness*(.75-.21*fi)*(exp(-r*60.)+exp(-r*16.)*.17);
 }
 return c;
}
void main(){
 float ratio=screenSize.x/screenSize.y;
 float radius=max(.92*ratio,1.2);
 vec2 uv=vec2((pos.x-.5)*ratio,1.-pos.y);
 vec2 v=(uv-vec2(0.,.576+radius))/radius;
 float d=length(v);
 float h=(d-1.)*radius;
 float sunX=mix(.153,-.155,focus)*ratio+pointer.x*.012;
 vec2 sun=vec2(sunX,.576+radius-sqrt(radius*radius-sunX*sunX)-.007);
 vec2 light=uv-sun;
 float halo=length(light);
 float heat=exp(-halo*6.);
 vec3 c=vec3(0.);
 if(h>=0.){
   c=sky(uv);
   c+=vec3(.032,.116,.33)*exp(-h*5.)+vec3(.09,.30,.72)*exp(-h*28.)+vec3(.48,.78,1.)*exp(-h*160.);
   c+=vec3(1.,.325,.125)*(heat*.74+exp(-halo*28.)*.73);
 } else {
   vec3 norm=vec3(v.x,-v.y,sqrt(max(0.,1.-d*d)));
   float t=.45+elapsed*.008+focus*.7+pointer.x*.02;
   mat2 rot=mat2(cos(t),sin(t),-sin(t),cos(t));
   vec2 surfacePlane=rot*norm.xz;
   vec2 p=surfacePlane*12.+24.;
   float land=layers(p*.88);
   float density=layers(p*4.);
   float ridges=layers(p*30.);
   vec2 wind=vec2(land,density);
   float clouds=layers((p+wind*.42)*5.+elapsed*.006);
   float bed=smoothstep(.398,.72,clouds+(.5-ridges)*.31);
   float sharp=pow(bed,1.6)+smoothstep(.46,.56,land)*.17;
   float u=-h;
   float edge=exp(-u*11.);
   vec3 water=mix(vec3(.005,.014,.035),vec3(.019,.059,.122),density);
   c=water+vec3(.052,.153,.31)*(edge+sharp*1.35)*exp(-u*5.6);
   c+=vec3(.15,.32,.56)*edge*sharp*(ridges*3.);
   float metro=smoothstep(.39,.51,land)*(1.-smoothstep(.54,.64,land))*smoothstep(.43,.63,density);
   float dots=noise(p*186.);
   float city=metro*(smoothstep(.69,.98,dots)*3.+.16)*smoothstep(.47,.63,ridges);
   c+=vec3(1.,.58,.25)*city*(1.-bed)*smoothstep(0.,.06,u)*exp(-u*3.2);
   c+=vec3(.29,.53,1.)*exp(-u*60.)+vec3(.75,.96,1.)*exp(-u*270.);
   c+=vec3(1.,.43,.22)*heat*(sharp*1.8+.92)*exp(-u*7.);
 }
 c+=vec3(1.,.62,.29)*exp(-halo*32.)*1.9;
 c+=vec3(1.,.84,.6)*exp(-halo*140.)*5.;
 c+=vec3(1.,.61,.4)*exp(-abs(light.y)*680.)*exp(-abs(light.x)*5.5)*.75;
 c+=vec3(1.,.63,.44)*exp(-abs(light.y)*94.)*exp(-abs(light.x)*12.)*.43;
 c+=(texture2D(grains,gl_FragCoord.xy/512.).b-.5)*.018;
 gl_FragColor=vec4(c,1.);
}`

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches, renderer, anim, phase=0, target=0, last=0
const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2)
const pointer=new THREE.Vector2()
const samples=new Uint8Array(512*512*4)
let seed=2500
for(let i=0;i<samples.length;i++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  samples[i]=seed>>>24
}
const texture=new THREE.DataTexture(samples,512,512)
texture.wrapS=texture.wrapT=THREE.RepeatWrapping
texture.minFilter=texture.magFilter=THREE.LinearFilter
texture.needsUpdate=true
const uniforms={screenSize:{value:new THREE.Vector2()},elapsed:{value:0},focus:{value:0},grains:{value:texture},pointer:{value:new THREE.Vector2()}}
const mat=new THREE.ShaderMaterial({uniforms,vertexShader:'varying vec2 pos; void main(){pos=uv; gl_Position=vec4(position.xy,0.,1.);}',fragmentShader})
const plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mat)
plane.frustumCulled=false
scene.add(plane)
const [track,guide]=$('#flight').querySelectorAll('path')
const satellite=$('#flight circle')
let length
function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer?.setSize(w,h,false)
  uniforms.screenSize.value.set(w,h)
  track.setAttribute('d',`M 0 ${.73*h} Q ${.5*w} ${.34*h} ${w} ${.59*h}`)
  guide.setAttribute('d',`M 0 ${.65*h} Q ${.5*w} ${.42*h} ${w} ${.74*h}`)
  length=track.getTotalLength()
  nodes.forEach((n,i)=>{
    let p=track.getPointAtLength(length*(i ? .82 : .24))
    n.style.left=(100*p.x/w)+'%';n.style.top=(100*p.y/h)+'%'
  })
  draw()
}
function draw(){
  uniforms.elapsed.value=phase
  uniforms.focus.value=target
  const p=track.getPointAtLength(length*((phase*.021+.42)%1))
  satellite.setAttribute('cx',p.x);satellite.setAttribute('cy',p.y)
  renderer?.render(scene,camera)
}
function step(now){
  if(paused||document.hidden)return
  anim=requestAnimationFrame(step)
  if(now-last<1000/40)return
  const dt=Math.min((now-last)/1000,.1)
  phase+=dt;last=now
  const ease=1-Math.exp(-dt*4)
  target+=(selected-target)*ease
  uniforms.pointer.value.lerp(pointer,ease)
  draw()
}
function refresh(){
  cancelAnimationFrame(anim)
  motion.setAttribute('aria-label',paused?'Play animation':'Pause animation')
  motion.querySelector('b').textContent=paused?'Play':'Pause'
  motion.querySelector('span').textContent=paused?'▷':'Ⅱ'
  if(!paused&&!document.hidden)anim=requestAnimationFrame(step)
}
try {
  renderer=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false})
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.6,Math.sqrt(2350000/(innerWidth*innerHeight))))
} catch { /* CSS fallback preserves navigation and project switching. */ }
size();refresh()
motion.onclick=()=>{paused=!paused;refresh()}
reduced.onchange=()=>{paused=reduced.matches;refresh()}
addEventListener('pointermove',e=>pointer.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5))
addEventListener('resize',size)
document.addEventListener('visibilitychange',refresh)



