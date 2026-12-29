import './shared.js'
import * as THREE from 'three'

const $ = s=>document.querySelector('.a-sheet '+s)
const art = $('.a-art'), canvas = $('canvas'), motion = $('[data-motion]')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = reduced.matches, index = 0, target = 0, time = 0, phase = 0, x=0, y=0
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'})
function tick(){ $('time').textContent = clock.format(new Date()) }
tick()
setInterval(tick,10000)
function motionLabel(){
  motion.classList.toggle('a-stop',paused)
  motion.lastChild.textContent=paused?'Play motion':'Pause motion'
}
motionLabel()
motion.onclick=()=>{paused=!paused; motionLabel()}
reduced.onchange=()=>{paused=reduced.matches; motionLabel()}
$('.a-pass').onclick=()=>{
  index=(index+1)%3
  target+=2*Math.PI/3
  $('.a-track').innerHTML='<span>0'+(index+1)+' / 03</span> '+['Listener','Planner','Speaker'][index]
  if(!renderer) $('.a-fallback').style.rotate=target+'rad'
}
art.addEventListener('pointermove',e=>{
  const b=art.getBoundingClientRect()
  x=(e.clientX-b.left)/b.width-.5
  y=(e.clientY-b.top)/b.height-.5
})
art.addEventListener('pointerleave',()=>{x=y=0})
let renderer
try{
  if(canvas.getContext('webgl2',{antialias:true,alpha:true})) renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true})
}catch{}
if(renderer) run()
else motion.hidden=true

function run(){
  const scene=new THREE.Scene()
  const camera=new THREE.PerspectiveCamera(31,1,.1,50)
  camera.position.z=12
  const tau=Math.PI*2
  // A closed trefoil with a changing section, assembled in a parallel-transport frame.
  class Strand extends THREE.Curve {
    getPoint(t, v=new THREE.Vector3()){
      const a=t*tau
      return v.set(Math.sin(a)+2*Math.sin(2*a),Math.cos(a)-2*Math.cos(2*a),-1.05*Math.sin(3*a))
    }
  }
  const path=new Strand()
  const steps=360, sides=76
  const frames=path.computeFrenetFrames(steps,true)
  const centers=path.getSpacedPoints(steps)
  const geo=new THREE.TubeGeometry(path,steps,1,sides,true)
  const point=new THREE.Vector3(), d=new THREE.Vector3()
  const occlusion=[], offset=new THREE.Vector3()
  for(let i=0;i<=steps;i++){
    const t=path.getUtoTmapping(i/steps)*tau
    for(let j=0;j<=sides;j++){
      const a=tau*j/sides
      const r=.677+.12*Math.sin(3*t+.4)+.105*Math.cos(2*a+t*3)+.035*Math.sin(3*a+6*t)
      d.copy(frames.normals[i]).multiplyScalar(-Math.cos(a)).addScaledVector(frames.binormals[i],Math.sin(a))
      point.copy(centers[i]).addScaledVector(d,r)
      geo.attributes.position.setXYZ(i*(sides+1)+j,point.x,point.y,point.z)
      let ao=0
      for(let n=0;n<steps;n+=6){
        const delta=offset.subVectors(centers[n],point)
        ao+=Math.max(0,delta.dot(d))/Math.pow(.25+delta.lengthSq(),1.8)
      }
      occlusion.push(Math.exp(-ao*.75))
    }
  }
  geo.setAttribute('occ',new THREE.Float32BufferAttribute(occlusion,1))
  geo.computeVertexNormals()
  // Average the duplicated vertices along both seams.
  const normals=geo.attributes.normal
  function weld(a,b){
    point.fromBufferAttribute(normals,a).add(d.fromBufferAttribute(normals,b)).normalize()
    for(const n of [a,b]) normals.setXYZ(n,point.x,point.y,point.z)
  }
  for(let i=0;i<=steps;i++) weld(i*(sides+1),i*(sides+1)+sides)
  for(let i=0;i<=sides;i++) weld(i,i+steps*(sides+1))
  const material=new THREE.ShaderMaterial({
    uniforms:{pulse:{value:0},moment:{value:0}},
    vertexShader:`
      attribute float occ;
      varying vec3 N, P;
      varying float ao, u;
      uniform float moment, pulse;
      void main(){
        ao=occ;u=uv.x;
        vec3 pos=position+normal*(.064*sin(18.84956*u-moment)+.12*pulse);
        vec4 p=modelViewMatrix*vec4(pos,1.);
        N=normalMatrix*normal;P=p.xyz;
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader:`
      varying vec3 N,P;
      varying float ao,u;
      uniform float moment,pulse;
      float box(float x,float left,float right,float w){
        return smoothstep(left-w,left+w,x)*(1.-smoothstep(right-w,right+w,x));
      }
      void main(){
        vec3 n=normalize(N),v=normalize(-P),r=reflect(-v,n);
        float q=r.y+.14*r.x-.14*r.z;
        float top=smoothstep(-.15,.65,q);
        float base=mix(.055,.78,top);
        base+=.30*smoothstep(.17,.45,q);
        base*=1.-.97*box(q,.68,.94,.048)*smoothstep(-.25,.24,r.z);
        base*=1.-.96*box(r.x,-.84,-.56,.03)*smoothstep(-.3,.25,r.z);
        base+=.80*box(q,.29,.37,.026);
        base+=.70*box(q,-.02,.017,.012);
        base+=.9*smoothstep(.26,.96,-q);
        base*=1.-.82*box(q,-.61,-.47,.047)*smoothstep(-.4,.4,r.z);
        base+=.6*box(r.x,.4,.6,.04)*smoothstep(-.28,.23,r.z);
        base+=.45*box(r.x,-.94,-.92,.012);
        vec3 col=vec3(base)*mix(vec3(1.,.97,.89),vec3(.89,.95,1.),top);
        float glint=box(q,-.37,-.18,.026)*smoothstep(-.95,-.1,-r.z);
        glint+=box(r.x,.79,.98,.05)*smoothstep(-.62,.4,-q);
        col=mix(col,vec3(1.,.21,.035),clamp(glint,0.,1.));
        col*=.27+.8*ao;
        float wave=sin(u*6.283185-moment);
        col=mix(col,vec3(1.,.205,.025),smoothstep(.997,.999,wave)+pulse*.6*smoothstep(.7,.99,wave));
        col+=.42*pow(1.-abs(dot(v,n)),3.);
        gl_FragColor=vec4(col,1.);
      }
    `
  })
  const object=new THREE.Mesh(geo,material)
  scene.add(object)
  let last=performance.now(),dirty=true,px=0,py=0
  function resize(){
    const {clientWidth:w,clientHeight:h}=art
    renderer.setPixelRatio(Math.min(2,devicePixelRatio))
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    object.scale.setScalar(Math.min(1,w/h)*(matchMedia("(max-width:760px),(max-aspect-ratio:1/1)").matches ? .76 : .81))
    dirty=true
  }
  new ResizeObserver(resize).observe(art)
  resize()
  function render(now){
    const dt=Math.min(.06,(now-last)*.001)
    last=now
    if(document.hidden||(!dirty&&paused&&phase===target))return
    dirty=false
    if(!paused){
      time+=dt
      px+=(x-px)*dt*5; py+=(y-py)*dt*5
    }
    phase+=(target-phase)*(1-Math.exp(-dt*4))
    if(paused||Math.abs(target-phase)<.001)phase=target
    const pulse=Math.sin(Math.min(Math.PI,(target-phase)*1.5))
    object.rotation.set(-.22+.29*Math.sin(.44*time)+py+.6*pulse,.36+.36*Math.sin(.54*time)+px+.23*phase,-.52+.19*Math.sin(.29*time)+phase)
    object.position.y=.06+.11*Math.sin(time)
    material.uniforms.pulse.value=pulse
    material.uniforms.moment.value=time*.65+phase
    renderer.render(scene,camera)
    $('.a-fallback').hidden=true
  }
  renderer.setAnimationLoop(render)
  canvas.addEventListener('webglcontextlost',()=>{$('.a-fallback').hidden=false})
  canvas.addEventListener('webglcontextrestored',()=>{dirty=true})
}

