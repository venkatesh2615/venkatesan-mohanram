import * as THREE from 'three'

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
 float horizon=screenSize.x<791.? .863:.774;
 float radius=max(.92*ratio,1.2);
 vec2 uv=vec2((pos.x-.5)*ratio,1.-pos.y);
 vec2 v=(uv-vec2(0.,horizon+radius))/radius;
 float d=length(v);
 float h=(d-1.)*radius;
 float sunX=mix(.153,-.155,focus)*ratio+pointer.x*.012;
 vec2 sun=vec2(sunX,horizon+radius-sqrt(radius*radius-sunX*sunX)-.007);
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

const scene=new THREE.Scene(), camera=new THREE.OrthographicCamera(-1,1,1,-1,0,2)
const pointer=new THREE.Vector2()
const samples=new Uint8Array(512*512*4)
let seed=4217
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
export function init(state){
 const $=s=>document.querySelector(s)
 const sky=$('#sky'),net=$('#network'),dust=$('#particles')
 const renderer=new THREE.WebGLRenderer({canvas:sky,alpha:true,powerPreference:'low-power'})
 const ctx=dust.getContext('2d'),ink=net.getContext('2d')
 const mouse=new THREE.Vector2(),dots=Array.from({length:1800},()=>[Math.random()*6.283,Math.random(),Math.random()])
 let last=0,phase=0,age=0,frame,dirty=true,active=true,network=false
 const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){if(entry.target===sky)active=entry.isIntersecting;else network=entry.isIntersecting}
 schedule()
 })
 observer.observe(sky);observer.observe(net)
 addEventListener('pointermove',e=>mouse.set(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5),{passive:true})
 function resize(){
 const w=sky.clientWidth,h=sky.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35,Math.sqrt(1750000/(w*h))))
 renderer.setSize(w,h,false)
 uniforms.screenSize.value.set(w,h)
 for(const canvas of [net,dust]){
 canvas.width=canvas.clientWidth*2;canvas.height=canvas.clientHeight*2
 }
 schedule()
 }
 const ro=new ResizeObserver(resize)
 for(const el of [sky,net,dust])ro.observe(el)
 function particles(still){
 const w=dust.width,r=w/3.28
 ctx.clearRect(0,0,w,w)
 const f=still?0:Math.max(0,1-age/1.45)**3
 for(let i=0;i<dots.length;i++){
 let [a,d,z]=dots[i]
 a+=phase*(.04+z*.05)
 const dist=r*(1.01+.52*d*d-f*d*1.2+.015*Math.sin(phase*2+a*7))
 const x=w/2+Math.cos(a)*dist,y=w/2+Math.sin(a)*dist
 ctx.fillStyle=i%3?'#ffdeab':'#a8cafc'
 ctx.globalAlpha=(1-d*.8)*(.45+.32*Math.cos(phase*1.7+i))*z
 ctx.fillRect(x,y,1+z*2,1+z*2)
 }
 }
 function graph(index){
 const w=net.width,h=net.height
 ink.clearRect(0,0,w,h)
 ink.save();ink.translate(w/2,h/2)
 for(let i=0;i<6;i++){
 const a=i*Math.PI/3-Math.PI/2,x=.37*w*Math.cos(a),y=.36*h*Math.sin(a),s=i===index
 ink.strokeStyle=s?'#ffdaac':'#668ddb88';ink.lineWidth=s?3:1.5
 ink.beginPath();ink.moveTo(0,0);ink.lineTo(x,y);ink.stroke()
 const q=(phase*.38+i*.23)%1
 ink.beginPath();ink.fillStyle=s?'#ffdeb9':'#acccff';ink.arc(x*q,y*q,s?6:3,0,Math.PI*2);ink.fill()
 }
 const r=w*.105
 const g=ink.createRadialGradient(0,0,0,0,0,r*1.65)
 g.addColorStop(0,'#101939');g.addColorStop(.5,'#182652');g.addColorStop(.62,'#6298e8aa');g.addColorStop(1,'#597ee600')
 ink.fillStyle=g;ink.fillRect(-r*2,-r*2,4*r,4*r)
 for(let j=0;j<38;j++){
 const a=phase*.3+j*.17
 ink.strokeStyle=j%4?'#87aaff55':'#ffd098aa'
 ink.beginPath();ink.ellipse(0,0,r*(1+.18*Math.cos(a*3)),r*.76,a,0,Math.PI*2);ink.stroke()
 }
 ink.restore()
 }
 function draw(now){
 frame=0
 const {still,index}=state()
 const dt=Math.min(.067,(now-last)/1000)
 if(!dirty&&dt<1/32){frame=requestAnimationFrame(draw);return}
 last=now
 if(!still){phase+=dt;age+=dt;pointer.lerp(mouse,.09)}
 if(active||dirty){
 uniforms.elapsed.value=phase
 uniforms.focus.value=still?0:Math.min(1,scrollY/sky.clientHeight)*.68
 renderer.render(scene,camera)
 particles(still)
 }
 if(network||dirty)graph(index)
 dirty=false
 if(!still&&(active||network)&&!document.hidden)frame=requestAnimationFrame(draw)
 }
 function schedule(){dirty=true;if(!frame)frame=requestAnimationFrame(draw)}
 document.addEventListener('visibilitychange',schedule)
 resize()
 return schedule
}
