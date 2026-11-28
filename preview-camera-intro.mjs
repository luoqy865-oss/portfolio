import * as THREE from './vendor/three.module.mjs';
import {buildCameraModel} from './preview-camera-model.mjs';

function gripPattern(){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
  const c=canvas.getContext('2d');c.fillStyle='#deded9';c.fillRect(0,0,128,128);
  for(let y=-12;y<140;y+=16){for(let x=-12;x<140;x+=16){
    c.beginPath();c.ellipse(x+(Math.floor(y/16)%2)*8,y,3,6,Math.PI/4,0,Math.PI*2);c.fillStyle='#ffffff88';c.fill();
    c.beginPath();c.ellipse(x+2+(Math.floor(y/16)%2)*8,y+3,2,4,Math.PI/4,0,Math.PI*2);c.fillStyle='#8a8b8520';c.fill();
  }}
  const texture=new THREE.CanvasTexture(canvas);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(1.2,3);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
function studioEnvironment(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;const c=canvas.getContext('2d');
  const gradient=c.createLinearGradient(0,0,0,512);gradient.addColorStop(0,'#dadada');gradient.addColorStop(.47,'#8b8c8d');gradient.addColorStop(.52,'#606163');gradient.addColorStop(1,'#d4d4d4');c.fillStyle=gradient;c.fillRect(0,0,1024,512);
  c.fillStyle='#ffffff';c.fillRect(90,70,65,235);c.fillRect(430,50,120,190);c.fillRect(780,70,45,235);c.fillStyle='#272727';c.fillRect(245,60,45,300);c.fillRect(675,65,35,260);
  const env=new THREE.CanvasTexture(canvas);env.mapping=THREE.EquirectangularReflectionMapping;env.colorSpace=THREE.SRGBColorSpace;return env;
}
const smooth=(a,b,t)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};

export function startCameraIntro(container){
  if(!container)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){container.remove();return}
  let renderer,env,grip,scene,model,raf;
  try{
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(window.innerWidth,window.innerHeight);
    renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
    container.append(renderer.domElement);
    scene=new THREE.Scene();env=studioEnvironment();scene.environment=env;
    scene.add(new THREE.HemisphereLight(0xffffff,0x787878,1.6));
    const key=new THREE.DirectionalLight(0xffffff,3.0);key.position.set(-4,7,9);scene.add(key);
    const fill=new THREE.DirectionalLight(0xffffff,2.4);fill.position.set(5,3,-7);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xffffff,1.4);rim.position.set(1,-2,5);scene.add(rim);
    grip=gripPattern();model=buildCameraModel({gripTexture:grip});scene.add(model);
  }catch(error){console.warn('三维动画不可用，直接展示照片墙。',error);container.remove();return}
  // 屏幕和最终页面共用同一组真实网页元素，整个过程中不复制、重建照片墙。
  const ruler=document.querySelector('.wall-ruler'),wall=document.querySelector('.wall-main');
  if(!ruler||!wall){env.dispose();grip.dispose();renderer.dispose();container.remove();return}
  const marker=document.createComment('photo-wall-position');ruler.before(marker);
  const viewport=document.createElement('div');viewport.className='camera-wall-viewport';
  const surface=document.createElement('div');surface.className='camera-wall-surface';
  surface.append(ruler,wall);viewport.append(surface);container.append(viewport);
  const previousOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';
  const screenObject=model.getObjectByName('screen-display');
  const camera=new THREE.PerspectiveCamera(33,window.innerWidth/window.innerHeight,.1,100);
  let startDistance=9;
  function resize(){
    const width=window.innerWidth,height=window.innerHeight,aspect=width/height;
    camera.aspect=aspect;camera.updateProjectionMatrix();startDistance=Math.max(9,5.9/(.88*2*Math.tan(THREE.MathUtils.degToRad(33)/2)*aspect));
    renderer.setSize(width,height);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  }
  resize();window.addEventListener('resize',resize,{passive:true});
  let cancelled=false;const start=performance.now(),duration=5500;
  const cleanup=()=>{
    if(cancelled)return;cancelled=true;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);
    model.traverse(object=>{if(object.geometry)object.geometry.dispose();if(object.material){const mats=Array.isArray(object.material)?object.material:[object.material];mats.forEach(material=>material.dispose())}});
    marker.replaceWith(ruler,wall);document.documentElement.style.overflow=previousOverflow;
    env.dispose();grip.dispose();renderer.dispose();container.remove();
  };
  function frame(now){
    if(cancelled)return;
    try{
      const p=Math.min(1,(now-start)/duration),rise=smooth(0,.17,p),turn=smooth(.22,.56,p),zoom=smooth(.68,.97,p),screenReveal=smooth(.56,.62,p);
      model.position.y=-1.0*(1-rise);model.rotation.y=Math.PI*turn;
      const navHeight=document.querySelector('.topnav').offsetHeight;
      const endDistance=.805+3.76/(2*Math.tan(THREE.MathUtils.degToRad(33)/2)*camera.aspect);
      const finalY=1.28-(window.innerHeight/2-navHeight)*3.76/window.innerWidth;
      camera.position.set(-.55*zoom,finalY*zoom,startDistance+(endDistance-startDistance)*zoom);
      camera.lookAt(-.55*zoom,finalY*zoom,0);camera.updateMatrixWorld();model.updateMatrixWorld(true);
      if(screenReveal>0){
        const points=[[-1.88,-1.28],[1.88,-1.28],[-1.88,1.28],[1.88,1.28]].map(([x,y])=>{
          const point=screenObject.localToWorld(new THREE.Vector3(x,y,0)).project(camera);
          return {x:(point.x+1)*window.innerWidth/2,y:(1-point.y)*window.innerHeight/2};
        });
        const left=Math.min(...points.map(point=>point.x)),right=Math.max(...points.map(point=>point.x));
        const top=Math.min(...points.map(point=>point.y)),bottom=Math.max(...points.map(point=>point.y));
        // 最后一小段平滑铺满页面，手机竖屏也不需要再切换第二份内容。
        const settle=smooth(.90,.99,p),mix=(a,b)=>a+(b-a)*settle;
        const wallLeft=mix(left,0),wallTop=mix(top,navHeight);
        const wallWidth=mix(right-left,window.innerWidth),wallHeight=mix(bottom-top,window.innerHeight-navHeight);
        Object.assign(viewport.style,{left:wallLeft+'px',top:wallTop+'px',width:wallWidth+'px',height:wallHeight+'px',opacity:String(screenReveal)});
        surface.style.transform='scale('+(wallWidth/window.innerWidth)+')';
      }
      // 放大的是同一面照片墙；只淡出相机和白色背景，不淡出照片墙本身。
      const sceneOpacity=1-smooth(.91,.99,p);
      container.style.backgroundColor='rgba(255,255,255,'+sceneOpacity+')';
      renderer.domElement.style.opacity=String(smooth(0,.10,p)*sceneOpacity);
      renderer.render(scene,camera);
      if(p<1)raf=requestAnimationFrame(frame);else cleanup();
    }catch(error){console.warn('三维动画结束，显示照片墙。',error);cleanup()}
  }
  raf=requestAnimationFrame(frame);
}
