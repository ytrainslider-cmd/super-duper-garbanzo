import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc7d8);
scene.fog = new THREE.Fog(0x9cc7d8, 75, 230);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe5f5ff,0x61715f,2.0));
const sun = new THREE.DirectionalLight(0xffedcf,2.6);
sun.position.set(-45,80,35); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-90; sun.shadow.camera.right=90; sun.shadow.camera.top=90; sun.shadow.camera.bottom=-90;
scene.add(sun);

const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x789b76), roadMat=mat(0x343d45), sidewalkMat=mat(0xb9bdb8), lineMat=mat(0xe9e5d7);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(420,420),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);

function box(w,h,d,m,x,y,z,shadow=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;scene.add(o);return o}
function road(x,z,w,d){box(w,.08,d,roadMat,x,.0,z,false);if(w>d){for(let a=-w/2+3;a<w/2-2;a+=7)box(3,.015,.13,lineMat,x+a,.05,z,false)}else{for(let a=-d/2+3;a<d/2-2;a+=7)box(.13,.015,3,lineMat,x,.05,z+a,false)}}
road(0,0,420,15); road(0,-65,420,13);road(0,65,420,13);road(-65,0,13,420);road(65,0,13,420);
for(const [x,z,w,d] of [[0,10,420,4],[0,-10,420,4],[10,0,4,420],[-10,0,4,420],[0,55,420,3],[0,-55,420,3],[55,0,3,420],[-55,0,3,420]])box(w,.12,d,sidewalkMat,x,.08,z,false);

const buildingMats=[0xb9c5c9,0x899da8,0xd4c9b8,0x718995,0xc0b8a8,0x566e7b].map(c=>mat(c));
const glass= new THREE.MeshStandardMaterial({color:0x9bc4d0,metalness:.25,roughness:.25});
const windowMat=new THREE.MeshStandardMaterial({color:0x35586a,metalness:.2,roughness:.35});
for(let gx=-4;gx<=4;gx++)for(let gz=-4;gz<=4;gz++){
  const x=gx*42+(Math.random()-.5)*8,z=gz*42+(Math.random()-.5)*8;
  if(Math.abs(x)<20||Math.abs(z)<20||Math.abs(x)<22&&Math.abs(z)<22)continue;
  const w=12+Math.random()*9,d=12+Math.random()*9,h=12+Math.random()*42;
  const m=buildingMats[Math.floor(Math.random()*buildingMats.length)];
  box(w,h,d,m,x,h/2,z);
  // Repeated window strips give the buildings visible detail.
  for(let yy=3;yy<h-1;yy+=3.2){
    for(let xx=-w/2+1.5;xx<w/2-1;xx+=2.6){
      box(.95,1.35,.08,windowMat,x+xx,yy,z+d/2+.045,false);
      box(.08,1.35,.95,windowMat,x+w/2+.045,yy,z+xx,false);
    }
  }
  if(h>35)box(w*.45,1.2,d*.45,mat(0x607a83),x,h+.6,z,false);
}
// Small storefronts near the central avenue.
for(let i=0;i<6;i++){
 const x=-48+i*19;
 box(12,5,9,mat([0xd9d2c2,0xc5d5d4,0xd9c4b4][i%3]),x,2.5,23);
 box(8,1.2,.18,mat(0x246e68),x,4.2,18.35,false);
 box(7,2.2,.15,glass,x,1.8,18.3,false);
}
// Park, paths, trees and benches.
box(34,.12,32,mat(0x628d62),-30,.02,-30,false);
for(let i=0;i<22;i++){
 const x=-43+Math.random()*26,z=-43+Math.random()*26;
 const trunk= new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,2.5,7),mat(0x76513a));trunk.position.set(x,1.25,z);trunk.castShadow=true;scene.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.7+Math.random()*.6,9,7),mat(0x39794e));crown.position.set(x,3.4,z);crown.castShadow=true;scene.add(crown);
}
for(let i=0;i<5;i++){box(3,.35,.55,mat(0x765640),-42+i*6,.65,-17,false);box(.18,1,.18,mat(0x555d5b),-43.2+i*6,.5,-17,false);box(.18,1,.18,mat(0x555d5b),-40.8+i*6,.5,-17,false)}
// Decorative parked cars.
const carColors=[0xc34f45,0x3e718c,0xe1e0d7,0x343b45,0xd2a34f];
function makeCar(x,z,color,rotation=0){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.2,.8,4.2),mat(color,.45));body.position.y=.75;body.castShadow=true;g.add(body);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.65,.8,2),glass);cabin.position.set(0,1.45,-.15);cabin.castShadow=true;g.add(cabin);
 for(const xx of [-1,1])for(const zz of [-1.35,1.35]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.22,12),mat(0x20252a));wheel.rotation.z=Math.PI/2;wheel.position.set(xx,.42,zz);g.add(wheel)}
 g.position.set(x,0,z);g.rotation.y=rotation;scene.add(g);return g;
}
for(let i=0;i<16;i++)makeCar(-80+i*10,13,carColors[i%carColors.length],0);

// Player avatar: friendly stylized person.
function makeAvatar(color=0x39a8ff){
 const g=new THREE.Group();
 const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.43,.8,4,8),mat(color,.65));shirt.position.y=1.2;shirt.castShadow=true;g.add(shirt);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.31,12,10),mat(0xe2b995));head.position.y=2.05;head.castShadow=true;g.add(head);
 const legs=new THREE.Mesh(new THREE.BoxGeometry(.52,.65,.34),mat(0x26384b));legs.position.y=.42;legs.castShadow=true;g.add(legs);
 const marker=new THREE.Mesh(new THREE.CircleGeometry(.65,20),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.13}));marker.rotation.x=-Math.PI/2;marker.position.y=.015;g.add(marker);
 return g;
}
const local=makeAvatar(0x26a6e8);scene.add(local);
let player={x:0,z:8,rotation:0,vy:0,onGround:true};
const remote=new Map();
const socket=io();
let joined=false, lastSend=0, joy={x:0,y:0}, jumping=false, lookPointer=null, yaw=0, pitch=.2;
const welcome=document.getElementById("welcome"),loading=document.getElementById("loading");
const input=document.getElementById("playerName");input.value="Stadsbezoeker"+Math.floor(Math.random()*90+10);
document.getElementById("enter").addEventListener("click",()=>{
 const name=input.value.trim().slice(0,18)||"Bezoeker";
 socket.emit("join",{name});document.getElementById("nameTag").textContent=name;
 welcome.style.display="none";joined=true;toast("Welkom in de stad!");
});
socket.on("welcome",data=>{for(const p of data.players||[])addRemote(p);});
socket.on("joined",p=>{player.id=p.id;});
function addRemote(p){if(!p||p.id===socket.id)return;let r=remote.get(p.id);if(!r){const avatar=makeAvatar(p.color||0xffb84d);scene.add(avatar);r={avatar,target:{x:p.x,z:p.z,rotation:p.rotation},name:p.name};remote.set(p.id,r)}else{r.name=p.name;r.target={x:p.x,z:p.z,rotation:p.rotation}}}
socket.on("player-joined",p=>{addRemote(p);toast((p.name||"Iemand")+" is de stad binnengekomen");});
socket.on("player-moved",p=>addRemote(p));
socket.on("player-left",id=>{const r=remote.get(id);if(r){scene.remove(r.avatar);remote.delete(id)}});
function updateCount(){document.getElementById("onlineCount").textContent=(remote.size+1)+" online"}
setInterval(updateCount,1000);
socket.on("connect",()=>{if(joined)socket.emit("join",{name:input.value})});
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.opacity=0,1900)}

// Touch joystick.
const joyEl=document.getElementById("joy"),knob=document.getElementById("knob");
let joyId=null;
function setJoy(e){const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=34,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}joy.x=dx/max;joy.y=dy/max;knob.style.transform=`translate(${dx}px,${dy}px)`}
joyEl.addEventListener("pointerdown",e=>{joyId=e.pointerId;joyEl.setPointerCapture(joyId);setJoy(e)});
joyEl.addEventListener("pointermove",e=>{if(e.pointerId===joyId)setJoy(e)});
function releaseJoy(e){if(e.pointerId===joyId){joyId=null;joy={x:0,y:0};knob.style.transform="translate(0,0)"}}
joyEl.addEventListener("pointerup",releaseJoy);joyEl.addEventListener("pointercancel",releaseJoy);
document.getElementById("jump").addEventListener("pointerdown",e=>{e.preventDefault();if(player.onGround){player.vy=7.5;player.onGround=false}});
renderer.domElement.addEventListener("pointerdown",e=>{if(e.clientX>innerWidth*.22&&e.clientY<innerHeight-150){lookPointer={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)}});
renderer.domElement.addEventListener("pointermove",e=>{if(lookPointer&&lookPointer.id===e.pointerId){yaw-=(e.clientX-lookPointer.x)*.006;pitch=Math.max(-.05,Math.min(.65,pitch+(e.clientY-lookPointer.y)*.003));lookPointer.x=e.clientX;lookPointer.y=e.clientY}});
renderer.domElement.addEventListener("pointerup",e=>{if(lookPointer?.id===e.pointerId)lookPointer=null});
renderer.domElement.addEventListener("pointercancel",()=>lookPointer=null);

// Keyboard support for desktop.
const keys={};addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.code==="Space"&&player.onGround){player.vy=7.5;player.onGround=false}});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 let forward=-joy.y+(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 let side=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 const len=Math.hypot(forward,side);if(len>1){forward/=len;side/=len}
 const speed=8;
 const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed*dt;
 const dz=(Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed*dt;
 player.x=THREE.MathUtils.clamp(player.x+dx,-195,195);
 player.z=THREE.MathUtils.clamp(player.z+dz,-195,195);
 if(len>.08)player.rotation=Math.atan2(dx,dz);
 player.vy-=18*dt;local.position.y+=player.vy*dt;if(local.position.y<0){local.position.y=0;player.vy=0;player.onGround=true}
 local.position.x=player.x;local.position.z=player.z;local.rotation.y=player.rotation;
 const camDist=8.5,camHeight=4.2;
 const target=new THREE.Vector3(player.x-Math.sin(yaw)*camDist,camHeight+pitch*3,player.z-Math.cos(yaw)*camDist);
 camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.x,1.4+pitch,player.z);
 for(const r of remote.values()){r.avatar.position.x=THREE.MathUtils.lerp(r.avatar.position.x,r.target.x,.18);r.avatar.position.z=THREE.MathUtils.lerp(r.avatar.position.z,r.target.z,.18);r.avatar.rotation.y=r.target.rotation}
 if(joined&&socket.connected&&performance.now()-lastSend>70){socket.emit("move",{x:player.x,z:player.z,rotation:player.rotation});lastSend=performance.now()}
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
loading.style.display="none";
