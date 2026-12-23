// RG CINEMATIC DIMENSION / D01 — architectural spatial proof, not final artwork.
const root = document.documentElement;
const mobileMedia = matchMedia('(max-width:1024px)');
const ids = ['welcome','identity','work','engineering','contact'];
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease = t => {t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
// Camera stations along one continuous architectural axis. No user camera controls.
const stations = {
 welcome:{x:0,y:2.05,z:13.6,fov:57,lookX:0,lookY:2.35},
 identity:{x:-.65,y:1.75,z:2.2,fov:49,lookX:.8,lookY:2.2},
 work:{x:-1.15,y:1.85,z:-12.5,fov:52,lookX:1.2,lookY:2.25},
 engineering:{x:-.35,y:2.3,z:-27.2,fov:53,lookX:.7,lookY:2.55},
 contact:{x:0,y:1.85,z:-42.0,fov:47,lookX:0,lookY:2.15}
};
const currentId=()=>root.classList.contains('locked')?'welcome':document.querySelector('.chapter:not([hidden])')?.id||'identity';
function installInputRouter(){
 let sum=0,last=0,lockedUntil=0,touch=null;
 const isInteractive=e=>e.target instanceof Element && Boolean(e.target.closest('button,a,input,select,textarea,dialog,[contenteditable=true]'));
 function canRoute(){return !root.classList.contains('traveling')&&!document.querySelector('dialog[open]');}
 function boundary(el,dir){return !el||el.scrollHeight-el.clientHeight<=2||(dir>0?el.scrollTop+el.clientHeight>=el.scrollHeight-3:el.scrollTop<=2);}
 function step(dir){
  if(!canRoute()||performance.now()<lockedUntil)return;
  const id=currentId(),n=ids.indexOf(id)+dir;
  if(n<0||n>=ids.length)return;
  lockedUntil=performance.now()+650;sum=0;
  if(id==='welcome')document.getElementById('enter')?.click();
  else if(ids[n]==='welcome')document.getElementById('replay')?.click();
  else document.querySelector(`.navigation [data-travel="${ids[n]}"]`)?.click();
 }
 window.addEventListener('wheel',e=>{
  if(mobileMedia.matches||e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||isInteractive(e)||!canRoute())return;
  const dir=Math.sign(e.deltaY),el=document.getElementById(currentId());
  if(!dir||!boundary(el,dir)){sum=0;return;}
  const now=performance.now();if(now-last>220||Math.sign(sum)!==dir)sum=0;last=now;
  sum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
  if(Math.abs(sum)>85){e.preventDefault();step(dir);}
 },{passive:false});
 window.addEventListener('touchstart',e=>{if(mobileMedia.matches||e.touches.length!==1||isInteractive(e)||!canRoute()){touch=null;return;}const t=e.touches[0],el=document.getElementById(currentId());touch={x:t.clientX,y:t.clientY,up:boundary(el,-1),down:boundary(el,1),id:currentId()};},{passive:true});
 window.addEventListener('touchend',e=>{if(!touch)return;const s=touch;touch=null;if(!canRoute()||s.id!==currentId()||!e.changedTouches.length)return;const t=e.changedTouches[0],dy=s.y-t.clientY,dx=s.x-t.clientX;if(Math.abs(dy)>85&&Math.abs(dy)>Math.abs(dx)*1.5&&(dy>0?s.down:s.up))step(Math.sign(dy));},{passive:true});
 window.addEventListener('touchcancel',()=>touch=null,{passive:true});
}
installInputRouter();
const params=new URLSearchParams(location.search);
root.dataset.dimensionEngine='loading';
import('./vendor/three.module.js').then(init).catch(e=>{root.dataset.dimensionEngine='fallback';console.warn('Dimension fallback:',e.message);});
async function init(T){
 if(T.REVISION!=='180')throw Error('Three.js r180 required; found '+T.REVISION);
 let renderer,canvas,pmrem,environment,active=true;
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  canvas=renderer.domElement;canvas.id='dimension-world';canvas.setAttribute('aria-hidden','true');
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.21;
  const scene=new T.Scene();scene.background=new T.Color(0x080a0e);scene.fog=new T.FogExp2(0x080a0e,.024);
  const camera=new T.PerspectiveCamera(52,1,.08,110);
  // Image-based illumination from a generated studio environment. No claim of photographed HDRI.
  const studio=new T.Scene();studio.background=new T.Color(0x15181e);
  function softbox(w,h,x,y,z,color,energy){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(energy),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);studio.add(m);}
  softbox(8,3,0,5,0,0xffddb4,3.8);softbox(2,7,-6,2,2,0xd3e6f4,2.1);softbox(2,6,6,1,-2,0xffc88a,3.0);softbox(8,2,0,1,-6,0xb6cbdc,1.3);
  pmrem=new T.PMREMGenerator(renderer);environment=pmrem.fromScene(studio,.08,.1,30);scene.environment=environment.texture;scene.environmentIntensity=1.02;
  studio.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});pmrem.dispose();pmrem=null;
  // Repeatable fine-grain material bump, generated locally; not a scanned stone texture.
  const tex=document.createElement('canvas');tex.width=tex.height=128;const c=tex.getContext('2d');const pixels=c.createImageData(128,128);let seed=741;
  for(let i=0;i<pixels.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)|0;const g=112+((seed>>>25)&63);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=g;pixels.data[i+3]=255;}c.putImageData(pixels,0,0);
  const grain=new T.CanvasTexture(tex);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(3,3);grain.anisotropy=renderer.capabilities.getMaxAnisotropy() || 1;
  const stone=new T.MeshStandardMaterial({color:0x292a2c,roughness:.62,metalness:.08,bumpMap:grain,bumpScale:.025});
  const floor=new T.MeshPhysicalMaterial({color:0x242629,roughness:.28,metalness:.28,clearcoat:.32,clearcoatRoughness:.27,bumpMap:grain,bumpScale:.014});
  const metal=new T.MeshStandardMaterial({color:0x4c4a48,roughness:.29,metalness:.78});
  const brass=new T.MeshStandardMaterial({color:0xbda17a,roughness:.29,metalness:.82});
  const dark=new T.MeshStandardMaterial({color:0x101419,roughness:.63,metalness:.25});
  const warm=new T.MeshStandardMaterial({color:0xffe2ad,emissive:0xffc679,emissiveIntensity:2.2,roughness:.35});
  const cool=new T.MeshStandardMaterial({color:0xb5c9ca,emissive:0x8aa9ac,emissiveIntensity:1.2,roughness:.45});
  const group=new T.Group();scene.add(group);
  // Shared geometry reduces memory; all dimensions are real world-space geometry.
  const unit=new T.BoxGeometry(1,1,1);
  function box(x,y,z,w,h,d,m,parent=group){const o=new T.Mesh(unit,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;}
  box(0,-.21,-17,13,.4,74,floor);box(0,6.45,-17,13,.45,74,stone);
  box(-6.48,3.1,-17,.45,6.4,74,dark);box(6.48,3.1,-17,.45,6.4,74,dark);
  // Longitudinal stone joints, brass inlays, recessed ceiling lights.
  for(const x of [-4.7,4.7]){box(x,.004,-17,.045,.009,72,brass);box(x,6.16,-17,.065,.028,72,warm);}
  for(let z=18;z>=-53;z-=4){
   box(0,.005,z,12.2,.012,.026,dark);
   for(const side of [-1,1]){
    box(side*5.98,3.04,z,.52,6.05,1.12,stone);
    box(side*5.68,3.08,z,.06,5.75,.95,metal);
    box(side*5.62,3.08,z+.39,.022,5.57,.026,brass);
    if(z%8===2||z%8===-6){box(side*5.58,3.15,z+.45,.025,4.8,.038,warm);}
   }
   box(0,5.98,z,12.4,.34,.82,stone);box(0,5.79,z+.37,12.2,.034,.06,brass);
  }
  // Profile: monumental stepped aperture, architectural composition rather than a floating icon.
  for(let j=0;j<3;j++){
   const z=-2.8-j*.7,span=4.8-j*.38;
   for(const side of [-1,1]){box(side*span,2.8,z,.23,5.6,.33,metal);box(side*(span-.13),2.8,z+.19,.028,5.45,.025,brass);}
   box(0,5.62,z,span*2+.23,.23,.33,metal);
  }
  // Exhibition: four genuine project screenshots, mounted in world-space framed displays.
  const slugs=['nova24','viktoria','akropolis','responsive-inspector'];
  const palette=[0xc5b3ff,0xe5c28a,0xaddceb,0x91e0c6];
  let dirty=true,selected=-1,exhibits=[],texturesLoaded=0;
  const loader=new T.TextureLoader();
  for(let i=0;i<4;i++){
   const pod=new T.Group();pod.position.set(i%2?3.25:-3.25,i<2?3.5:1.28,-19.35);pod.rotation.y=i%2?-.08:.08;group.add(pod);
   const screenW=3.05,screenH=screenW*9/16;
   box(0,0,-.10,screenW+.22,screenH+.22,.22,metal,pod);
   box(0,0,.026,screenW+.07,screenH+.07,.04,brass,pod);
   const material=new T.MeshBasicMaterial({color:0x30363f,toneMapped:false});
   const screen=new T.Mesh(new T.PlaneGeometry(screenW,screenH),material);screen.position.z=.055;pod.add(screen);
   const border=new T.MeshStandardMaterial({color:palette[i],emissive:palette[i],emissiveIntensity:.3,roughness:.35});
   box(0,-screenH/2-.14,0,screenW*.65,.025,.08,border,pod);
   exhibits.push({border});
   // Load full-size desktop screenshots once the gallery is approached.
   exhibits[i].load=()=>{if(exhibits[i].requested)return;exhibits[i].requested=true;loader.load('./showcase-media/'+slugs[i]+'-desktop.jpg',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy() || 1;material.map=t;material.color.setHex(0xffffff);material.needsUpdate=true;texturesLoaded++;dirty=true;requestAnimationFrame(()=>window.RGDimension?.refresh());},undefined,()=>{exhibits[i].missing=true;});};
  }
  // System: layered engineered racks with connected light channels, not spinning logos.
  for(let row=0;row<3;row++){
   const z=-31.5-row*2.15;
   for(const side of [-1,1]){
    const x=side*3.85;box(x,2.55,z,1.65,4.9,.26,metal);box(x,2.55,z+.17,1.48,4.62,.08,dark);
    for(let k=0;k<8;k++){const y=.6+k*.55;box(x,y,z+.25,1.34,.12,.19,metal);box(x,y+.08,z+.37,1.08,.025,.035,k%3===0?warm:cool);}
    box(side*4.78,2.55,z+.28,.035,4.6,.08,brass);
   }
   box(0,5.52,z,9.7,.12,.24,metal);box(0,5.44,z,9.5,.025,.065,cool);
  }
  // Final horizon: tall aperture and warm luminous architectural wall.
  box(0,2.9,-51.8,12.3,5.8,.3,dark);
  const horizonMat=new T.MeshStandardMaterial({color:0x443b2e,emissive:0x977347,emissiveIntensity:.42,roughness:.8});
  box(0,1.7,-51.55,9.6,2.3,.04,horizonMat);box(0,2.9,-51.48,9.6,.045,.05,warm);
  for(const side of [-1,1]){box(side*5.0,2.9,-51.4,.12,5.75,.17,brass);}
  // Batch repeated static geometry by material into actual GPU instances.
  group.updateMatrixWorld(true);
  const batches=new Map();group.traverse(o=>{if(o.isMesh&&o.geometry===unit){if(!batches.has(o.material))batches.set(o.material,[]);batches.get(o.material).push(o);}});
  for(const [material,objects] of batches){if(objects.length<2)continue;const instances=new T.InstancedMesh(unit,material,objects.length);objects.forEach((o,i)=>{instances.setMatrixAt(i,o.matrixWorld);o.removeFromParent();});instances.instanceMatrix.needsUpdate=true;instances.computeBoundingSphere();scene.add(instances);}
  scene.add(new T.HemisphereLight(0xd0d5da,0x62503b,1.2));
  const key=new T.DirectionalLight(0xffdfb8,2.0);key.position.set(-5,8,7);scene.add(key);
  // A single local light follows the camera bay; avoid dozens of shadow maps.
  const local=new T.PointLight(0xffcc92,46,16,2);scene.add(local);
  const secondary=new T.PointLight(0xb4c7d1,20,12,2);scene.add(secondary);
  const quality=params.get('quality')||'sharp';
  const motionCeiling=quality==='low'?420000:quality==='balanced'?720000:quality==='ultra'?2100000:1500000;
  const stillCeiling=quality==='low'?1500000:quality==='balanced'?3800000:quality==='ultra'?8294400:5000000;
  const mobileMotionCeiling=quality==='low'?320000:quality==='balanced'?480000:quality==='ultra'?900000:640000;
  const mobileStillCeiling=quality==='low'?900000:quality==='balanced'?1800000:quality==='ultra'?4200000:2400000;
  // RG_D0105_HD: stationary supersampling, bounded by actual device limits.
  const gl=renderer.getContext();
  const maxBuffer=Math.min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  const maxViewport=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const maxWidth=Math.min(maxBuffer,maxViewport[0]);
  const maxHeight=Math.min(maxBuffer,maxViewport[1]);
  let requestedScale=1,actualScale=1,renderingMotion=false;
  function resolutionPolicy(w,h,inMotion){
   const native=Math.max(1,devicePixelRatio||1);
   const preferred=inMotion?Math.min(native,mobileMedia.matches?1.15:1.5):quality==='low'?Math.min(native,1.5):quality==='balanced'?Math.min(native,1.5):quality==='ultra'?Math.min(3,Math.max(2,native)):Math.min(2,Math.max(1.5,native));
   const limit=mobileMedia.matches?(inMotion?Math.min(budget,mobileMotionCeiling):Math.min(stillCeiling,mobileStillCeiling)):(inMotion?budget:stillCeiling);
   const scale=Math.min(preferred,Math.sqrt(limit/(w*h)),maxWidth/w,maxHeight/h);
   return {preferred,scale:Math.max(Number.EPSILON,scale)};
  }
  const minMotion=Math.min(motionCeiling,420000);
  let wasMobile=mobileMedia.matches;
  let budget=wasMobile?Math.min(motionCeiling,mobileMotionCeiling):motionCeiling;
  let lastSize='',lastId='',lastFlight=null,from={...stations.welcome},pose={...stations.welcome};
  let lastRender=0,slow=0,frameCount=0,measurements=[];
  function size(inMotion=false){
   const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
   if(wasMobile!==mobileMedia.matches){wasMobile=mobileMedia.matches;budget=wasMobile?Math.min(motionCeiling,mobileMotionCeiling):motionCeiling;lastSize='';}
   const {preferred,scale:dpr}=resolutionPolicy(w,h,inMotion);
   requestedScale=preferred;actualScale=dpr;renderingMotion=inMotion;
   const k=`${w}:${h}:${dpr.toFixed(6)}`;
   if(k!==lastSize){renderer.setDrawingBufferSize(w,h,dpr);camera.aspect=w/h;lastSize=k;dirty=true;}
  }
  function paint(next,inMotion){
   size(inMotion);camera.position.set(next.x,next.y,next.z);camera.fov=next.fov+(camera.aspect<.8?8:0);camera.updateProjectionMatrix();camera.lookAt(next.lookX,next.lookY,next.z-8.5);
   local.position.set(-3.3,4.7,next.z-3);secondary.position.set(3.8,3.1,next.z-5);const now=performance.now();
   renderer.render(scene,camera);frameCount++;dirty=false;pose={...next};
   if(inMotion&&lastRender){const dt=now-lastRender;if(dt>0){measurements.push(dt);if(measurements.length>30)measurements.shift();if(dt>55)slow++;else slow=Math.max(0,slow-1);const floor=mobileMedia.matches?Math.min(mobileMotionCeiling,220000):minMotion;if(slow>=3&&budget>floor){budget=Math.max(floor,Math.floor(budget*.83));slow=0;lastSize='';}}}
   lastRender=now;
  }
  function blend(a,b,t){return Object.fromEntries(Object.keys(a).map(k=>[k,a[k]+(b[k]-a[k])*t]));}
  function clearReveal(){root.classList.remove('dimension-transition');for(const k of ['--dimension-reveal','--dimension-out','--dimension-clip'])root.style.removeProperty(k);delete root.dataset.dimensionPhase;delete root.dataset.dimensionOpening;}
  function fallback(reason){active=false;root.classList.remove('dimension-on');clearReveal();root.dataset.dimensionEngine='fallback';canvas?.remove();console.warn('Dimension fallback:',reason);}
  function draw(flight,entered){
   if(!active)return false;
   try{
    const id=flight?.target||(entered?currentId():'welcome');
    const target=stations[id]||stations.identity;
    if(id==='work'||id==='engineering'||id==='contact')exhibits.forEach(x=>x.load());
    const selection=Number(document.getElementById('featured-project')?.dataset.film||0);if(selection!==selected){selected=selection;exhibits.forEach((v,i)=>v.border.emissiveIntensity=i===selected?1.5:.25);dirty=true;}
    if(flight){
     // Only camera flights and the preserved bird may use this renderer during travel.
     if(!flight.dimension){root.classList.remove('dimension-on');clearReveal();return false;}
     if(lastFlight!==flight){lastFlight=flight;from={...pose};lastRender=0;slow=0;}
     const p=clamp(flight.elapsed/flight.duration),t=ease(p);const next=blend(from,target,t);
     if(id==='engineering')next.y+=.36*Math.sin(Math.PI*t);
     if(id==='work')next.x-=.4*Math.sin(Math.PI*t);
     root.classList.add('dimension-on');paint(next,true);
     const q=flight.mobile?(p>=1?1:0):ease((p-.34)/.60);const out=1-ease(p/.25);root.classList.add('dimension-transition');root.dataset.dimensionPhase=flight.dimensionStaged?'incoming':'outgoing';root.dataset.dimensionOpening=String(Boolean(flight.opening));root.style.setProperty('--dimension-out',String(out));root.style.setProperty('--dimension-reveal',String(q));root.dataset.dimensionProgress=p.toFixed(3);
     return true;
    }
    clearReveal();root.classList.add('dimension-on');delete root.dataset.dimensionProgress;
    if(lastFlight||lastId!==id||dirty||lastSize===''){lastFlight=null;lastId=id;lastRender=0;paint(target,false);}else{size();if(dirty)paint(target,false);}
    return true;
   }catch(e){fallback(e.message);return false;}
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost');});
  while(root.classList.contains('traveling'))await new Promise(r=>setTimeout(r,100));
  paint(stations[currentId()]||stations.welcome,false);
  document.body.prepend(canvas);root.classList.add('dimension-on');root.dataset.dimensionEngine='ready';
  window.RGDimension={draw,refresh:()=>{if(!root.classList.contains('traveling')){dirty=true;draw(null,!root.classList.contains('locked'));}},info:()=>({revision:T.REVISION,budget,stillCeiling,quality,mobile:mobileMedia.matches,mobileMotionCeiling,mobileStillCeiling,requestedScale,actualScale,renderingMotion,maxWidth,maxHeight,antialias:gl.getContextAttributes()?.antialias===true,bufferWidth:gl.drawingBufferWidth,bufferHeight:gl.drawingBufferHeight,width:canvas.width,height:canvas.height,pixels:canvas.width*canvas.height,frames:frameCount,texturesLoaded,active,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles})};
  window.addEventListener('resize',()=>{lastSize='';dirty=true;window.RGDimension?.refresh();},{passive:true});
  const gallery=document.getElementById('featured-project');if(gallery)new MutationObserver(()=>window.RGDimension?.refresh()).observe(gallery,{attributes:true,attributeFilter:['data-film']});
  // No continuous independent rendering loop: the existing master clock drives draw().
 }catch(e){active=false;canvas?.remove();environment?.dispose();pmrem?.dispose();renderer?.dispose();root.classList.remove('dimension-on','dimension-transition');root.dataset.dimensionEngine='fallback';console.warn('Dimension fallback:',e.message);}
}