import './shared.js'
import './echo.css'
import * as T from 'three'
const clock=()=>document.querySelector('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
clock();setInterval(clock,10000)
const stage=document.querySelector('#stage'),motion=document.querySelector('[data-motion]'),split=document.querySelector('#split')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let elapsed=0,saved='0.00'
let paused=reduce.matches,target=0,phase=0,draw=()=>{}
function pause(v){
 paused=v
 motion.classList.toggle('paused',v)
 motion.setAttribute('aria-label',v?'Play motion':'Pause motion')
}
pause(paused)
motion.onclick=()=>pause(!paused)
reduce.onchange=()=>pause(reduce.matches)
split.onclick=()=>{
 target=1-target
 if(target)saved=elapsed.toFixed(2)
 split.setAttribute('aria-pressed',!!target)
 split.querySelector('span').textContent=target?'Resume signal':'Interrupt signal'
 document.querySelector('output').textContent=target?'Context saved · '+saved+' s':'Resumed from '+saved+' s'
 if(paused){phase=target;draw()}
}
const gl=document.createElement('canvas').getContext('webgl2',{alpha:true,antialias:true})
if(gl)start()
else{
 stage.style.background='center / contain no-repeat url(/previews/signal.webp)'
 motion.hidden=true;motion.style.display='none'
 split.addEventListener('click',()=>stage.style.filter=target?'grayscale(1)':'')
}
function start(){
 const renderer=new T.WebGLRenderer({canvas:gl.canvas,context:gl,alpha:true,antialias:true})
 stage.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,50)
 camera.position.z=6
 const root=new T.Group()
 scene.add(root)
 const time={value:0},gap={value:0}
 const path=`
 uniform float t,split;
 varying vec3 radiance;
 void main(){
 float a=position.x, f=position.y, r=position.z;
 float u=a+0.23*t;
 float twist=2.*a+0.55*t+1.4*f;
 float wave=sin(3.*a-t*1.2)+0.5*cos(5.*a+t*.6);
 float w=0.52*(1.+0.34*wave);
 float radius=1.08+w*(f*cos(twist)+.24*sin(twist*2.+f*3.))+.095*wave;
 vec3 p=vec3(radius*cos(a),radius*sin(a),w*f*sin(twist)*1.6+.36*cos(2.*a+.6*t));
 p.x+=.28*p.y;
 p.y*=.92;
 p+=vec3(cos(a)*.25,sin(a)*.25,.06)*r;
 p.x+=sign(f)*split*.32;
 p.y+=sign(f)*split*.12;
 p.z+=split*f*.65;
 float flash=pow(.5+.5*cos(3.*u+f*1.65),5.);
 float edge=pow(abs(f),6.);
 vec3 gold=mix(vec3(1.,.215,.027),vec3(1.,.75,.44),.45+.45*sin(2.*a+f*2.-t*.7));
 radiance=gold*(.12+.29*flash+.23*edge+.06*cos(21.*f))*(1.+p.z*.42);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 #ifdef SPARK
 gl_PointSize=1.+2.1*abs(f);
 radiance=gold*(.65+.3*sin(19.*a+t+30.*f))*(1.-min(abs(r)*.21,.8));
 #endif
 }`
 for(const spark of [false,true]){
 const coords=[]
 const count=matchMedia('(max-width:760px)').matches?116:184
 const add=(a,f,r)=>coords.push(a,f,r)
 if(spark){
 for(let i=0;i<6000;i++)add(Math.random()*6.283,Math.random()*2-1,(Math.random()-.5)**3*32)
 }else{
 for(let i=0;i<count;i++){
 const f=2*i/(count-1)-1
 for(let j=0;j<400;j++){add(j*Math.PI/200,f,0);add((j+1)*Math.PI/200,f,0)}
 }}
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 const mat=new T.ShaderMaterial({uniforms:{t:time,split:gap},defines:spark?{SPARK:1}:{},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:path,fragmentShader:`
 varying vec3 radiance;
 void main(){
 float opacity=1.;
 #ifdef SPARK
 opacity=1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
 #endif
 gl_FragColor=vec4(radiance,opacity);
 }`})
 const obj=spark?new T.Points(geo,mat):new T.LineSegments(geo,mat)
 obj.frustumCulled=false;root.add(obj)
 }
 let x=0,y=0
 stage.onpointermove=e=>{const b=stage.getBoundingClientRect();x=(e.clientX-b.left)/b.width-.5;y=(e.clientY-b.top)/b.height-.5}
 stage.onpointerleave=()=>x=y=0
 draw=()=>{gap.value=phase;renderer.render(scene,camera)}
 new ResizeObserver(()=>{
 const w=stage.clientWidth,h=stage.clientHeight
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
 renderer.setSize(w,h)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 root.scale.setScalar(Math.min(w/h,1)*(w<760?1.09:.94))
 root.position.y=w<760?0:.13
 draw()
 }).observe(stage)
 let last=performance.now()
 renderer.setAnimationLoop(now=>{
 const dt=Math.min((now-last)/1000,.055);last=now
 if(paused||document.hidden)return
 if(!target)elapsed+=dt
 time.value=elapsed*.66
 phase+=(target-phase)*(1-Math.exp(-dt*5))
 root.rotation.x+=((.22+.27*Math.sin(time.value*.51)+y*.8)-root.rotation.x)*dt*4
 root.rotation.y+=((-.22+.34*Math.sin(time.value*.67)+x*1.2)-root.rotation.y)*dt*4
 root.rotation.z=time.value*.11
 draw()
 })
}

