import * as THREE from './vendor/three.module.mjs';

function roundedBlock(width,height,depth,radius,material,bevel=.035){
  const x=-width/2,y=-height/2,w=width,h=height,r=Math.min(radius,w/2,h/2);
  const shape=new THREE.Shape();
  shape.moveTo(x+r,y);shape.lineTo(x+w-r,y);shape.quadraticCurveTo(x+w,y,x+w,y+r);
  shape.lineTo(x+w,y+h-r);shape.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  shape.lineTo(x+r,y+h);shape.quadraticCurveTo(x,y+h,x,y+h-r);
  shape.lineTo(x,y+r);shape.quadraticCurveTo(x,y,x+r,y);
  const edge=Math.min(bevel,depth*.2);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:depth-edge*2,bevelEnabled:true,bevelThickness:edge,bevelSize:edge,bevelSegments:3,curveSegments:8,steps:1});
  geometry.translate(0,0,-depth/2+edge);
  return new THREE.Mesh(geometry,material);
}

function roundPart(radius,depth,material,segments=64){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,depth,segments),material);
  mesh.rotation.x=Math.PI/2;
  return mesh;
}

export function buildCameraModel({screenTexture,gripTexture}={}){
  const root=new THREE.Group();root.name='camera-model';
  const black=new THREE.MeshStandardMaterial({color:0x1b1c1e,metalness:.7,roughness:.29});
  const dark=new THREE.MeshStandardMaterial({color:0x0c0d0e,metalness:.45,roughness:.24});
  const side=new THREE.MeshStandardMaterial({color:0x8c8d8c,metalness:.9,roughness:.25});
  const chrome=new THREE.MeshStandardMaterial({color:0xd5d6d4,metalness:.95,roughness:.16});
  const satin=new THREE.MeshStandardMaterial({color:0x777b7d,metalness:.88,roughness:.34});
  const rubber=new THREE.MeshStandardMaterial({color:0xe3e3dd,metalness:.15,roughness:.58,map:gripTexture||null});
  const add=(object,name,x=0,y=0,z=0)=>{object.name=name;object.position.set(x,y,z);root.add(object);return object};
  add(roundedBlock(5.56,3.36,1.08,.23,side,.06),'solid-metal-body');
  add(roundedBlock(5.42,3.19,.12,.20,black,.035),'front-body-panel',0,0,.56);
  add(roundedBlock(5.42,3.19,.10,.18,dark,.025),'rear-body-panel',0,0,-.56);
  add(roundedBlock(.8,2.64,.16,.17,rubber,.04),'front-grip',-1.98,-.08,.68);
  add(roundedBlock(.82,.8,.15,.13,rubber,.035),'rear-grip',-2.13,1.03,-.68);

  // Cylinders are true depth-bearing geometry rather than flat printed circles.
  const lensX=.55,lensY=-.02;
  const rings=[
    [1.37,.18,.69,dark,'lens-base'],[1.30,.13,.83,satin,'lens-barrel'],
    [1.23,.12,.94,chrome,'lens-chrome-rim'],[1.16,.10,1.04,dark,'lens-rim'],
    [1.08,.055,1.12,satin,'lens-inner-ring'],[1.01,.05,1.17,dark,'lens-shutter']
  ];
  rings.forEach(([radius,depth,z,material,name])=>add(roundPart(radius,depth,material),name,lensX,lensY,z));
  const ringLine=add(new THREE.Mesh(new THREE.TorusGeometry(1.08,.012,8,96),chrome),'lens-ring-highlight',lensX,lensY,1.205);
  const bladeMaterial=new THREE.MeshStandardMaterial({color:0x262728,metalness:.35,roughness:.35,side:THREE.DoubleSide});
  for(let i=0;i<6;i++){
    const a=(Math.PI*2*i)/6,b=(Math.PI*2*(i+1))/6;
    const shape=new THREE.Shape();shape.moveTo(0,0);shape.lineTo(Math.cos(a)*.8,Math.sin(a)*.8);shape.lineTo(Math.cos(b)*.8,Math.sin(b)*.8);shape.closePath();
    const blade=new THREE.Mesh(new THREE.ShapeGeometry(shape),bladeMaterial.clone());blade.material.color.offsetHSL(0,0,(i%2)*.025);add(blade,'shutter-blade-'+i,lensX,lensY,1.206+i*.0003);
  }
  add(roundPart(.075,.04,chrome,32),'front-sensor-ring',-1.1,.98,.66);
  add(roundPart(.044,.046,dark,24),'front-sensor',-1.1,.98,.69);

  // Back screen: a physical inset bezel plus a plane for the placeholder wall.
  add(roundedBlock(4.08,2.88,.12,.13,chrome,.025),'screen-outer-frame',.55,0,-.66);
  add(roundedBlock(3.96,2.76,.14,.10,black,.025),'screen-bezel',.55,0,-.73);
  const screenMaterial=new THREE.MeshBasicMaterial({map:screenTexture||null,color:screenTexture?0xffffff:0x090909});
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(3.76,2.56),screenMaterial);
  screen.rotation.y=Math.PI;add(screen,'screen-display',.55,0,-.805);
  const buttons=[[-2.13,.47,.17],[-1.7,.47,.17],[-2.13,-.91,.17],[-1.7,-.91,.17]];
  buttons.forEach(([x,y,r],i)=>{
    add(roundPart(r+.035,.09,chrome,40),'rear-button-ring-'+i,x,y,-.69);
    add(roundPart(r,.11,black,40),'rear-button-'+i,x,y,-.76);
  });
  add(roundPart(.43,.12,chrome),'rear-control-wheel-rim',-1.91,-.18,-.7);
  add(roundPart(.35,.13,satin),'rear-control-wheel',-1.91,-.18,-.77);
  add(roundPart(.16,.14,dark),'rear-control-center',-1.91,-.18,-.85);
  const dialRing=add(new THREE.Mesh(new THREE.TorusGeometry(.28,.012,8,64),chrome),'dial-inner-ring',-1.91,-.18,-.85);
  dialRing.rotation.y=Math.PI;

  // The left side has visible thickness and inset port details.
  const port=roundedBlock(.60,1.56,.04,.06,dark,.01);port.rotation.y=Math.PI/2;add(port,'side-port-cover',-2.79,.35,0);
  for(let i=0;i<2;i++){
    const button=roundedBlock(.33,.18,.055,.025,chrome,.008);button.rotation.y=Math.PI/2;add(button,'side-port-button-'+i,-2.83,-.31-i*.28,0);
  }
  const dial=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.14,64),satin);add(dial,'top-knurled-dial',-1.92,1.78,0);
  const dialCap=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.03,64),chrome);add(dialCap,'top-dial-cap',-1.92,1.87,0);
  for(let i=0;i<24;i++){
    const a=i*Math.PI*2/24;const notch=new THREE.Mesh(new THREE.BoxGeometry(.017,.12,.017),dark);
    add(notch,'top-dial-notch-'+i,-1.92+Math.cos(a)*.305,1.78,Math.sin(a)*.305);
  }
  const shutter=new THREE.Mesh(new THREE.CylinderGeometry(.20,.20,.10,48),chrome);add(shutter,'shutter-button',1.45,1.78,0);
  root.userData.screenMaterial=screenMaterial;
  return root;
}
