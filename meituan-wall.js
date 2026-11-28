import {startCameraIntro} from './preview-camera-intro.mjs';
const files=['22_proc.jpg','23_proc.jpg','24_proc.jpg','25_proc.jpg','26_proc.jpg','27_proc.jpg','28_proc.jpg','29_proc.jpg','30_proc.jpg','31proc.jpg','32_proc.jpg','33_proc.jpg','34proc.jpg'];
const sizes=[[789,1063],[775,1035],[770,1031],[763,1024],[769,1024],[744,1021],[756,1030],[770,1019],[800,1020],[764,1004],[768,1038],[768,1033],[763,1006]];
const wall=document.querySelector('.mt-wall'),scroll=document.querySelector('.mt-scroll'),dialog=document.querySelector('.mt-dialog'),large=dialog.querySelector('img'),infoDialog=document.querySelector('.mt-info-dialog');
let lastButton=null;
for(let col=0;col<3;col++){
 const column=document.createElement('div');column.className='mt-column';
 for(let row=0;row<files.length*3;row++){
  const index=(row*3+col*5)%files.length,figure=document.createElement('figure'),button=document.createElement('button'),img=document.createElement('img');
  const variation=(row%files.length+col*2)%6;
  figure.className='mt-figure';figure.dataset.hanger=variation;
  const hanger=document.createElement('span');hanger.className='mt-hanger '+(variation%2===0?'mt-pin':'mt-clip');hanger.setAttribute('aria-hidden','true');
  const hangerImage=document.createElement('img');hangerImage.src='preview-assets/meituan/'+(variation%2===0?'pushpin-approved.png':'binder-clip-approved.png');hangerImage.alt='';hanger.append(hangerImage);
  button.className='mt-button';button.type='button';button.setAttribute('aria-label',`查看饮品图文作品 ${index+1}`);img.src='preview-assets/meituan/'+files[index];img.alt=`美团饮品 DIY 图文作品 ${index+1}`;img.width=sizes[index][0];img.height=sizes[index][1];img.loading='lazy';button.append(img);figure.append(button,hanger);column.append(figure);
 }
 wall.append(column);
}
const figures=wall.querySelectorAll('.mt-column:first-child .mt-figure');let ready=false;
const period=()=>figures[13].offsetTop-figures[0].offsetTop;
requestAnimationFrame(()=>{scroll.scrollTop=period();ready=true});
scroll.addEventListener('scroll',()=>{if(!ready)return;const n=period();if(!n)return;if(scroll.scrollTop<n*.3)scroll.scrollTop+=n;else if(scroll.scrollTop>n*1.7)scroll.scrollTop-=n},{passive:true});
// Keep the gallery drifting gently, while letting visitors browse at their own pace.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let previousFrame=0,remainder=0,resumeAt=0;
function pauseForInteraction(){resumeAt=performance.now()+1800;remainder=0}
scroll.addEventListener('wheel',pauseForInteraction,{passive:true});
scroll.addEventListener('touchstart',pauseForInteraction,{passive:true});
scroll.addEventListener('touchmove',pauseForInteraction,{passive:true});
scroll.addEventListener('keydown',pauseForInteraction);
function autoScroll(now){
 const elapsed=previousFrame?Math.min(now-previousFrame,50):0;previousFrame=now;
 if(ready&&!reducedMotion.matches&&!dialog.open&&!infoDialog.open&&!document.hidden&&now>=resumeAt){
  remainder+=elapsed*0.03125;
  const pixels=Math.floor(remainder);
  if(pixels){scroll.scrollTop+=pixels;remainder-=pixels}
 }
 requestAnimationFrame(autoScroll);
}
requestAnimationFrame(autoScroll);
wall.addEventListener('click',e=>{const button=e.target.closest('.mt-button');if(!button)return;lastButton=button;const img=button.querySelector('img');large.src=img.src;large.alt=img.alt;dialog.showModal()});
dialog.querySelector('.mt-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener('close',()=>lastButton?.focus());
let infoTrigger=null;
document.querySelectorAll('.mt-info-tab').forEach(tab=>tab.addEventListener('click',()=>{infoTrigger=tab;infoDialog.showModal()}));
infoDialog.querySelector('.mt-info-close').addEventListener('click',()=>infoDialog.close());
infoDialog.addEventListener('click',e=>{if(e.target===infoDialog)infoDialog.close()});
infoDialog.addEventListener('close',()=>infoTrigger?.focus());
startCameraIntro(document.querySelector('.camera-intro'));
