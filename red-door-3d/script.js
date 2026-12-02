/* Fine Fold / Red Door interactive showcase. No global CSS or window event assignments. */
const chapters = [
  {title:'The Red Door',kicker:'THE RED DOOR · MDF SERIES',description:'A red double-door menu cover with fine gold lines and a brass clasp.',theta:-.30,phi:1.31,d:6.7,target:[0,.03,0]},
  {title:'The back',kicker:'THE RED DOOR · MDF SERIES',description:'Pale wood on the reverse, with dark textured binding and brass studs along both edges.',theta:-3.48,phi:1.23,d:6.7,target:[0,0,0]},
  {title:'The clasp',kicker:'THE RED DOOR · MDF SERIES',description:'A closer view of the brass clasp and the gold detail on the red panels.',theta:-6.02,phi:1.43,d:3.05,target:[.02,.11,.15]},
  {title:'Full view',kicker:'THE RED DOOR · MDF SERIES',description:'Turn the cover to see its shape, thickness and finish from every side.',theta:-6.65,phi:1.22,d:6.8,target:[0,.02,0]}
];
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const smooth=x=>x*x*(3-2*x);
const lerp=(a,b,t)=>a+(b-a)*t;
const asset=name=>new URL('./assets/'+name,import.meta.url).href;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const delayReject=(ms)=>new Promise((_,reject)=>setTimeout(()=>reject(new Error('3D dependency loading timed out')),ms));

export function mountRedDoor(root){
  if(!root || root.dataset.rdMounted) return ()=>{};
  root.dataset.rdMounted='true';
  const get=s=>root.querySelector(s), sticky=get('.rd__sticky'), host=get('[data-canvas]');
  const controlsUI=get('[data-controls]'), loader=get('[data-loader]');
  const cleanups=[]; let disposed=false, chapter=-1, progress=0, sceneAPI=null, pendingScroll=false, lastProgress=-1, trigger=null;
  function on(el,event,fn,options){el.addEventListener(event,fn,options);cleanups.push(()=>el.removeEventListener(event,fn,options));}
  function scrollRange(){return Math.max(1,root.offsetHeight-sticky.offsetHeight);}
  function goTo(i){const y=window.scrollY+root.getBoundingClientRect().top-(parseFloat(getComputedStyle(sticky).top)||0)+scrollRange()*i/3;window.scrollTo({top:y,behavior:motion.matches?'instant':'smooth'});}
  function update(p){
    progress=clamp(p,0,1);const i=Math.min(3,Math.floor(progress*3+.5));
    get('[data-progress]').style.transform=`scaleX(${progress})`;
    if(i!==chapter){chapter=i;const c=chapters[i];get('[data-kicker]').textContent=c.kicker;get('[data-title]').textContent=c.title;get('[data-description]').textContent=c.description;const photo=get('[data-fallback] img');const name=['reference-front.webp','reference-back.webp','reference-detail.webp','reference-front.webp'][i];if(i!==0||photo.dataset.changed){photo.src=asset(name);photo.dataset.changed='true';}photo.alt=['Original red double-door menu with brass clasp','Original wooden back and metal studs','Close-up photograph of the gold-toned clasp','Original red double-door menu'][i];root.querySelectorAll('[data-step]').forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));}
    if(Math.abs(lastProgress-progress)>0.00001){lastProgress=progress;sceneAPI?.onScroll(progress);}
  }
  function nativeScroll(){if(pendingScroll)return;pendingScroll=true;requestAnimationFrame(()=>{pendingScroll=false;if(!disposed&&!trigger){const top=parseFloat(getComputedStyle(sticky).top)||0;update((top-root.getBoundingClientRect().top)/scrollRange());}});}
  on(window,'scroll',nativeScroll,{passive:true});on(window,'resize',nativeScroll,{passive:true});
  root.querySelectorAll('[data-step]').forEach(b=>on(b,'click',()=>goTo(Number(b.dataset.step))));
  root.querySelectorAll('[data-action]').forEach(b=>on(b,'click',()=>sceneAPI?.action(b.dataset.action)));
  on(host,'keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','=', '0'].includes(e.key)&&sceneAPI){e.preventDefault();sceneAPI.key(e.key);}});
  update(0);nativeScroll();
  // GSAP ScrollTrigger is optional; the same continuous scroll timeline works natively if unavailable.
  Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([g,s])=>{
    if(disposed)return;const gsap=g.gsap||g.default, ScrollTrigger=s.ScrollTrigger||s.default;gsap.registerPlugin(ScrollTrigger);
    const state={p:progress};trigger=ScrollTrigger.create({trigger:root,start:()=>`top top+=${parseFloat(getComputedStyle(sticky).top)||0}`,end:()=>`+=${scrollRange()}`,invalidateOnRefresh:true,onUpdate:self=>{state.p=self.progress;update(state.p);}});update(trigger.progress);
  }).catch(()=>{});
  function fallback(message){if(disposed)return;root.classList.remove('is-ready');controlsUI.hidden=true;loader.hidden=true;get('.rd__guide').textContent=message;}
  (async()=>{
    try{
      const [THREE,orbit,rounded]=await Promise.race([Promise.all([import('three'),import('three/addons/controls/OrbitControls.js'),import('three/addons/geometries/RoundedBoxGeometry.js')]),delayReject(12000)]);
      if(disposed)return;
      sceneAPI=await buildScene(THREE,orbit.OrbitControls,rounded.RoundedBoxGeometry,root,host,()=>disposed,()=>fallback('3D unavailable · original product photograph shown'));
      if(disposed){sceneAPI?.dispose();return;}
      sceneAPI.onScroll(progress,true);root.classList.add('is-ready');loader.hidden=true;controlsUI.hidden=false;
    }catch(err){console.warn('Red Door showcase:',err);fallback('3D unavailable · original product photograph shown');}
  })();
  return ()=>{disposed=true;delete root.dataset.rdMounted;trigger?.kill();sceneAPI?.dispose();cleanups.forEach(fn=>fn());root.classList.remove('is-ready');controlsUI.hidden=true;};
}

async function buildScene(T,OrbitControls,RoundedBox,root,host,isDisposed,onFailure){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.08,45);
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  const owned=new Set(), own=x=>(owned.add(x),x), localEvents=[];
  const listen=(el,type,fn,opts)=>{el.addEventListener(type,fn,opts);localEvents.push(()=>el.removeEventListener(type,fn,opts));};
  let animation=0, disposed=false, resizeObserver=null, intersection=null, visible=true, controls=null;
  function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(animation);resizeObserver?.disconnect();intersection?.disconnect();controls?.dispose();localEvents.forEach(fn=>fn());owned.forEach(x=>x.dispose?.());renderer.dispose();renderer.domElement.remove();}
  try{
    // Neutral-warm studio reflection map. Generated locally; no external HDR required.
    const envCanvas=document.createElement('canvas');envCanvas.width=512;envCanvas.height=256;
    const cx=envCanvas.getContext('2d');cx.fillStyle='#292624';cx.fillRect(0,0,512,256);
    function softbox(x,y,w,h,color){const grad=cx.createRadialGradient(x,y,1,x,y,Math.max(w,h)*.7);grad.addColorStop(0,color);grad.addColorStop(.48,color);grad.addColorStop(1,'rgba(40,36,32,0)');cx.fillStyle=grad;cx.fillRect(x-w,y-h,2*w,2*h);}
    softbox(118,63,77,63,'#fff4e2');softbox(365,93,58,48,'#bdcad7');softbox(235,20,103,37,'#f8e4c7');softbox(480,110,45,50,'#ab8060');
    const env=own(new T.CanvasTexture(envCanvas));env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;
    const pmrem=new T.PMREMGenerator(renderer);const envRT=own(pmrem.fromEquirectangular(env));scene.environment=envRT.texture;pmrem.dispose();
    scene.add(new T.HemisphereLight(0xf7e6d0,0x615047,1.45));
    const keyLight=new T.DirectionalLight(0xffe5c7,2.65);keyLight.position.set(-3.5,5.2,5);scene.add(keyLight);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);Object.assign(keyLight.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:13});keyLight.shadow.bias=-.0004;keyLight.shadow.normalBias=.025;keyLight.shadow.radius=3;own(keyLight.shadow);
    const fill=new T.DirectionalLight(0xe4ebff,1.15);fill.position.set(4,1.7,3);scene.add(fill);
    const rim=new T.DirectionalLight(0xffc28d,2.1);rim.position.set(1.8,4,-4.7);scene.add(rim);
    const loader=new T.TextureLoader();
    async function load(name,srgb=true){const t=own(await loader.loadAsync(asset(name)));if(disposed||isDisposed()){t.dispose();throw Error('Showcase removed');}t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
    const [p1,p2,m1,m2,wood,binding,bump]=await Promise.all([load('panel-1.webp'),load('panel-2.webp'),load('panel-1-metal.webp',false),load('panel-2-metal.webp',false),load('wood.webp'),load('binding.webp'),load('binding-bump.webp',false)]);
    const mat=(p)=>own(new T.MeshStandardMaterial(p));
    const red=mat({color:0x82121d,roughness:.46,metalness:.2});
    const faces=[p1,p2].map((map,i)=>mat({map,metalness:.78,metalnessMap:i?m2:m1,roughness:.47,envMapIntensity:.65}));
    const plywood=mat({map:wood,roughness:.75,metalness:0});
    const woodEdge=mat({color:0xaa8968,roughness:.78});
    binding.rotation=Math.PI/2;binding.center.set(.5,.5);bump.rotation=Math.PI/2;bump.center.set(.5,.5);
    const leather=mat({map:binding,bumpMap:bump,bumpScale:.012,roughness:.43,metalness:.08,envMapIntensity:.55});
    const dark=mat({color:0x36211d,roughness:.65});
    const brass=mat({color:0xb88a35,metalness:.84,roughness:.28,envMapIntensity:1.2});
    const brassDark=mat({color:0x76501b,metalness:.76,roughness:.40});
    const studMat=mat({color:0xd0b98a,metalness:.88,roughness:.24,envMapIntensity:1.1});
    const slotMat=mat({color:0x4b351b,metalness:.3,roughness:.6});
    const model=new T.Group();scene.add(model);
    function mesh(g,m,x=0,y=0,z=0){const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;model.add(a);return a;}
    function box(w,h,d,r,m,x=0,y=0,z=0){return mesh(own(new RoundedBox(w,h,d,2,r)),m,x,y,z);}
    function plane(w,h,m,x,y,z,back=false){const a=mesh(own(new T.PlaneGeometry(w,h)),m,x,y,z);if(back)a.rotation.y=Math.PI; a.castShadow=false;return a;}
    // Dimensions are relative photo-derived units; panels stay closed as in the reference.
    const W=3.30,H=3.20,rail=.265, gap=.016, inner=W-rail*2,pw=(inner-gap)/2;
    box(W-.08,H-.024,.16,.019,woodEdge,0,0,-.045);
    box(inner,H-.035,.065,.009,woodEdge,0,0,-.135);
    plane(inner-.013,H-.046,plywood,0,0,-.169,true);
    box(inner,H-.04,.055,.006,dark,0,0,.055);
    [-1,1].forEach((sign,i)=>{const x=sign*(pw/2+gap/2);box(pw,H-.035,.102,.009,red,x,0,.114);plane(pw-.009,H-.044,faces[i],x,0,.166);});
    [-1,1].forEach(sign=>box(rail,H,.37,.047,leather,sign*(W-rail)/2,0,.015));
    const domeGeo=own(new T.SphereGeometry(1,20,12));
    const screwGeo=own(new T.CylinderGeometry(1,1,1,24));
    function dome(x,y,z,r,depth,m=studMat){const a=mesh(domeGeo,m,x,y,z);a.scale.set(r,r,depth);return a;}
    function disk(x,y,z,r,depth,m=brass){const a=mesh(screwGeo,m,x,y,z);a.rotation.x=Math.PI/2;a.scale.set(r,depth,r);return a;}
    function screw(x,y,z,r,back=false){disk(x,y,z,r,.018,brassDark);dome(x,y,z+(back?-.011:.011),r*.87,.022,brass);const a=box(r*1.05,.009,.006,.002,slotMat,x,y,z+(back?-.033:.033));a.rotation.z=.28;}
    for(const side of [-1,1])for(const y of [1.22,.41,-.41,-1.22])for(const z of [-.171,.201]){disk(side*(W-rail)/2,y,z,.057,.012,brassDark);dome(side*(W-rail)/2,y,z+(z>0?.009:-.009),.051,.028);}
    // Two rear fasteners, oriented with the rotated back photograph.
    screw(-.57,1.46,-.176,.042,true);screw(.58,1.46,-.176,.042,true);
    // Antique swing latch: separate plates, screws, pivot, curved hook and catch.
    const plateZ=.189;
    box(.132,.38,.044,.057,brassDark,-.095,.035,plateZ);
    box(.119,.365,.036,.052,brass,-.095,.035,plateZ+.013);
    box(.132,.36,.041,.057,brassDark,.131,.015,plateZ);
    box(.119,.345,.036,.05,brass,.131,.015,plateZ+.013);
    for(const [x,y] of [[-.095,.17],[-.095,-.10],[.131,.14],[.131,-.11]])screw(x,y,.22,.033);
    disk(-.095,.044,.235,.060,.048,brassDark);dome(-.095,.044,.265,.047,.022,brass);
    disk(.139,.036,.243,.049,.066,brassDark);dome(.139,.036,.282,.038,.019,brass);
    const hook=new T.Shape();hook.moveTo(-.14,.035);hook.bezierCurveTo(-.14,.23,.22,.26,.282,.085);hook.bezierCurveTo(.302,.033,.26,-.016,.22,.004);hook.lineTo(.181,.035);hook.bezierCurveTo(.224,.08,.14,.145,.01,.133);hook.bezierCurveTo(-.055,.126,-.068,.068,-.052,.035);hook.closePath();
    const hookG=own(new T.ExtrudeGeometry(hook,{depth:.037,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:2,curveSegments:12,steps:1}));
    mesh(hookG,brass,0,0,.255);dome(.245,.046,.302,.037,.022,brass);
    // Transparent physical shadow catcher and subtle contact shadow.
    const floor=new T.Mesh(own(new T.PlaneGeometry(20,20)),own(new T.ShadowMaterial({opacity:.11})));floor.rotation.x=-Math.PI/2;floor.position.y=-1.65;floor.receiveShadow=true;scene.add(floor);
    const sc=document.createElement('canvas');sc.width=sc.height=128;const sx=sc.getContext('2d'),sg=sx.createRadialGradient(64,64,5,64,64,64);sg.addColorStop(0,'rgba(0,0,0,.55)');sg.addColorStop(.5,'rgba(0,0,0,.25)');sg.addColorStop(1,'rgba(0,0,0,0)');sx.fillStyle=sg;sx.fillRect(0,0,128,128);
    const shadow=new T.Mesh(own(new T.PlaneGeometry(4.6,1.65)),own(new T.MeshBasicMaterial({map:own(new T.CanvasTexture(sc)),transparent:true,depthWrite:false})));shadow.rotation.x=-Math.PI/2;shadow.position.y=-1.644;scene.add(shadow);
    controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.075;controls.enablePan=false;controls.rotateSpeed=.7;controls.zoomSpeed=.8;controls.minPolarAngle=.47;controls.maxPolarAngle=1.70;controls.minDistance=2.35;controls.maxDistance=15;controls.touches.TWO=T.TOUCH.DOLLY_ROTATE;controls.autoRotateSpeed=.8;
    let currentP=0, dragging=false, following=true, spin=false, requested=null, frameTime=performance.now(), width=1,height=1;
    const spherical=new T.Spherical(), targetVec=new T.Vector3(), camVec=new T.Vector3();
    const spinBtn=root.querySelector('[data-action=spin]');
    function setSpin(v){spin=v;controls.autoRotate=v;spinBtn.setAttribute('aria-pressed',String(v));}
    function view(p){let scaled=p*3;let a=Math.min(2,Math.floor(scaled)),t=smooth(scaled-a);if(motion.matches){a=Math.min(3,Math.round(scaled));t=0;}const c=chapters[a],n=chapters[Math.min(3,a+1)];const aspect=width/height;const wideFit=Math.max(1,1.02/aspect);const focus=aspect>1.25?.88:1;return {theta:lerp(c.theta,n.theta,t),phi:lerp(c.phi,n.phi,t),d:lerp(c.d,n.d,t)*wideFit*focus,target:c.target.map((v,i)=>lerp(v,n.target[i],t))};}
    function place(v,instant=false,dt=1/60){const blend=instant||motion.matches?1:1-Math.exp(-dt*7.5);targetVec.set(...v.target);spherical.set(v.d,v.phi,v.theta);camVec.setFromSpherical(spherical);if(instant){controls.target.copy(targetVec);camera.position.copy(camVec).add(controls.target);}else{
      // Interpolate spherical angles rather than Cartesian positions, preserving orbit radius.
      const off=camera.position.clone().sub(controls.target), cur=new T.Spherical().setFromVector3(off);let delta=v.theta-cur.theta;delta=Math.atan2(Math.sin(delta),Math.cos(delta));cur.theta+=delta*blend;cur.phi=lerp(cur.phi,v.phi,blend);cur.radius=lerp(cur.radius,v.d,blend);controls.target.lerp(targetVec,blend);camera.position.setFromSpherical(cur).add(controls.target);
    }controls.update();}
    function resize(){const r=host.getBoundingClientRect();width=Math.max(1,r.width);height=Math.max(1,r.height);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.5:1.8));renderer.setSize(width,height,false);if(following){requested=view(currentP);place(requested,true);}renderer.render(scene,camera);}
    function onScroll(p,instant=false){currentP=p;if(dragging)return;setSpin(false);following=true;requested=view(p);if(instant)place(requested,true);}
    function stopFollow(){following=false;}
    controls.addEventListener('start',()=>{dragging=true;stopFollow();setSpin(false);});controls.addEventListener('end',()=>{dragging=false;});
    // Normal wheel scroll moves the presentation. Shift+wheel is explicitly reserved for zoom.
    listen(renderer.domElement,'wheel',e=>{if(!e.shiftKey){e.stopImmediatePropagation();return;}stopFollow();setSpin(false);},{capture:true,passive:false});
    function zoom(f){stopFollow();setSpin(false);const off=camera.position.clone().sub(controls.target);off.setLength(clamp(off.length()*f,controls.minDistance,controls.maxDistance));camera.position.copy(controls.target).add(off);controls.update();}
    function action(name){if(name==='in')zoom(.82);else if(name==='out')zoom(1.22);else if(name==='reset'){setSpin(false);following=true;requested=view(currentP);}else if(name==='spin'){stopFollow();setSpin(!spin);}}
    function key(k){if(k==='+'||k==='=')return zoom(.82);if(k==='-')return zoom(1.22);if(k==='0')return action('reset');stopFollow();setSpin(false);const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));if(k==='ArrowLeft')s.theta-=.18;if(k==='ArrowRight')s.theta+=.18;if(k==='ArrowUp')s.phi-=.12;if(k==='ArrowDown')s.phi+=.12;s.phi=clamp(s.phi,controls.minPolarAngle,controls.maxPolarAngle);camera.position.setFromSpherical(s).add(controls.target);controls.update();}
    // Keep the scroll timeline authoritative only when the page is actually scrolling.
    resizeObserver=new ResizeObserver(resize);resizeObserver.observe(host);intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;},{threshold:0});intersection.observe(host);
    listen(renderer.domElement,'webglcontextlost',e=>{e.preventDefault();dispose();onFailure();});
    resize();onScroll(0,true);
    function frame(now){if(disposed)return;animation=requestAnimationFrame(frame);const dt=clamp((now-frameTime)/1000,.001,.05);frameTime=now;if(!visible||document.hidden)return;if(following&&requested&&!dragging)place(requested,false,dt);else controls.update();renderer.render(scene,camera);}
    animation=requestAnimationFrame(frame);
    return {onScroll,action,key,dispose};
  }catch(e){dispose();throw e;}
}

// Automatic initialization for the supplied HTML. For SPA use, call mountRedDoor on mount and its returned disposer on unmount.
for(const root of document.querySelectorAll('.rd'))mountRedDoor(root);
