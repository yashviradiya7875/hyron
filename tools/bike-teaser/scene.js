import * as THREE from 'three';
import {RectAreaLightUniformsLib} from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';RectAreaLightUniformsLib.init();
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {SVGLoader} from 'three/examples/jsm/loaders/SVGLoader.js';
import logoSvg from './logo.svg';
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
const M=(c,r,m,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,...o});
const paint=M(0x08090a,.32,.1,{clearcoat:1,clearcoatRoughness:.12});
const satin=M(0x0d0e10,.45,.6), metal=M(0x3a3d42,.3,1), dark=M(0x050506,.6,.2), rubber=M(0x060607,.78,0), seatM=M(0x060606,.7,0);
const CY=0x08f9ec;
const lamp=new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveIntensity:0});
const cyan=new THREE.MeshStandardMaterial({color:0x021010,emissive:new THREE.Color(CY),emissiveIntensity:0});
// badge: satin aluminium letters, cyan enamel shard
const mark=M(0x8f9496,.34,1),markCyan=M(0x067f79,.3,0,{clearcoat:1,clearcoatRoughness:.1});
const bike=new THREE.Group();
const add=(g,m,p,r)=>{const o=new THREE.Mesh(g,m);if(p)o.position.copy(p);if(r)o.rotation.set(...r);bike.add(o);return o};
const tube=(a,b,r,m,r2=r)=>{const d=b.clone().sub(a);const o=add(new THREE.CylinderGeometry(r2,r,d.length(),40),m,a.clone().addScaledVector(d,.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
const curve=(pts,r,m)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,r,20),m);
const ext=(pts,w,m,z=0,b=.01)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:24});g.translate(0,0,z-w/2+b);return add(g,m)};
// superellipse loft along x: stations [x, yTop, yBot, halfWidth, exponent, widthBias(0 low..1 high)]
function loft(st,m,NU=140,NV=96){
 const cv=[1,2,3,4,5].map(k=>new THREE.CatmullRomCurve3(st.map((s,i)=>V(i/(st.length-1),s[k]??.5,0)),false,'centripetal'));
 const cx=new THREE.CatmullRomCurve3(st.map((s,i)=>V(i/(st.length-1),s[0],0)),false,'centripetal');
 const pos=[],idx=[];
 for(let i=0;i<=NU;i++){const u=i/NU,x=cx.getPoint(u).y,[t,b,w,n,bi]=cv.map(c=>c.getPoint(u).y);
  const cy=b+(t-b)*bi;
  for(let j=0;j<NV;j++){const a=j/NV*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
   const e=2/n;const z=Math.sign(c)*Math.abs(c)**e*w,yy=Math.sign(s)*Math.abs(s)**e;pos.push(x,cy+(yy>0?yy*(t-cy):yy*(cy-b)),z)}}
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*NV+j,b=i*NV+(j+1)%NV,c=a+NV,d=b+NV;idx.push(a,c,b,b,c,d)}
 for(const [r,f] of [[0,0],[NU,1]]){const k=pos.length/3;let x=0,y=0;for(let j=0;j<NV;j++){x+=pos[(r*NV+j)*3]/NV;y+=pos[(r*NV+j)*3+1]/NV}pos.push(x,y,0);for(let j=0;j<NV;j++){const a=r*NV+j,b=r*NV+(j+1)%NV;f?idx.push(b,a,k):idx.push(a,b,k)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return add(g,m)}
const lathe=(prof,m,p)=>add(new THREE.LatheGeometry(prof.map(a=>new THREE.Vector2(...a)),160),m,p,[Math.PI/2,0,0]);
const tread=(()=>{const c=document.createElement('canvas');c.width=4096;c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4096,512);x.strokeStyle='#000';x.lineCap='round';
 for(let i=-2;i<34;i++){const o=i*128;for(const d of[1,-1]){const y=v=>256+d*v;x.lineWidth=13;x.beginPath();x.moveTo(o+(d<0?64:0),y(14));x.bezierCurveTo(o+50+(d<0?64:0),y(60),o+80+(d<0?64:0),y(110),o+150+(d<0?64:0),y(165));x.stroke();x.lineWidth=8;x.beginPath();x.moveTo(o+70+(d<0?64:0),y(40));x.lineTo(o+128+(d<0?64:0),y(105));x.stroke()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.anisotropy=16;return t})();
rubber.bumpMap=tread;rubber.bumpScale=8;
const grip=M(0x0a0a0b,.7,0),disc=M(0x3a3d42,.38,.9,{flatShading:true});
const spinners=[];
const RA=V(0,.32),FA=V(1.42,.32);
function wheel(c,w,rear){
 const R=.32,ri=.222,h=w/2,p=[];
 p.push([ri,-h*.72]);for(let i=0;i<=36;i++){const a=-Math.PI/2+i/36*Math.PI;p.push([ri+.03+(R-ri-.03)*Math.cos(a)**.62,h*Math.sin(a)])}p.push([ri,h*.72]);
 lathe(p,rubber,c);
 const q=h*.74;lathe([[ri-.022,-q+.01],[ri+.006,-q],[ri+.006,-q+.008],[ri-.018,-q*.5],[ri-.02,q*.5],[ri+.006,q-.008],[ri+.006,q],[ri-.022,q-.01],[ri-.03,q*.5],[ri-.03,-q*.5],[ri-.022,-q+.01]],satin,c);
 const n0=bike.children.length;
 for(let i=0;i<5;i++)for(const sd of[-1,1]){const a=i/5*Math.PI*2+.3,b=a+sd*.2;
  tube(V(c.x+Math.cos(a+sd*.35)*.04,c.y+Math.sin(a+sd*.35)*.04,0),V(c.x+Math.cos(b)*.186,c.y+Math.sin(b)*.186,0),.0115,satin,.009)}
 {const g=new THREE.Group();g.position.copy(c);for(const m of bike.children.slice(n0)){g.add(m);m.position.sub(c)}bike.add(g);spinners.push(g)}
 add(new THREE.CylinderGeometry(.045,.045,w*.8,48),satin,c,[Math.PI/2,0,0]);
 add(new THREE.CylinderGeometry(.018,.018,rear?.3:.27,32),metal,c,[Math.PI/2,0,0]);
 for(const z of rear?[-w*.5-.012]:[-.075,.075]){const ro=rear?.11:.155,i0=rear?.075:.118;
  lathe([[i0,-.0025],[ro,-.0025],[ro,.0025],[i0,.0025],[i0,-.0025]],disc,V(c.x,c.y,z));
  for(let i=0;i<30;i++){const a=i/30*6.283,rr=i0+(ro-i0)*[.28,.5,.72][i%3];add(new THREE.CylinderGeometry(.0036,.0036,.0062,12),M(0x020202,.9,0),V(c.x+Math.cos(a)*rr,c.y+Math.sin(a)*rr,z),[Math.PI/2,0,0])}
  for(let i=0;i<6;i++){const a=i/6*6.283;tube(V(c.x+Math.cos(a)*.035,c.y+Math.sin(a)*.035,z),V(c.x+Math.cos(a+.35)*(i0+.004),c.y+Math.sin(a+.35)*(i0+.004),z),.005,dark)}}
}
wheel(RA,.19,true);wheel(FA,.125,false);
// fork (24deg rake)
const k=Math.tan(.42);const fk=(y,z,o=0)=>V(FA.x-.035-(y-FA.y)*k+o,y,z);
for(const z of[-.105,.105]){tube(fk(.29,z),fk(.62,z),.021,metal);tube(fk(.56,z),fk(1.0,z),.029,satin);ext([[1.35,.27],[1.44,.28],[1.45,.35],[1.385,.4],[1.34,.4]],.03,satin,z,.006);
 ext([[1.305,.36],[1.35,.36],[1.345,.47],[1.30,.47]].map(([x,y])=>[x-.005,y]),.035,satin,z*.85,.008)}
ext([[1.03,.93],[1.17,.915],[1.18,.95],[1.03,.965]],.25,satin,0,.008);ext([[1.075,.78],[1.21,.765],[1.215,.80],[1.07,.815]],.25,satin,0,.008);
// front fender
{const s=new THREE.Shape(),r0=.335,r1=.347;s.absarc(0,0,r1,.95,2.75,false);s.absarc(0,0,r0,2.72,1.0,true);const g=new THREE.ExtrudeGeometry(s,{depth:.11,bevelEnabled:true,bevelSize:.003,bevelThickness:.012,bevelSegments:4,curveSegments:80});g.translate(FA.x,FA.y,-.055);add(g,paint);
 for(const z of[-.075,.075])ext([[1.28,.44],[1.32,.42],[1.40,.655],[1.31,.65]],.008,paint,z,.003)}
// swingarm + drive
for(const z of[-.125,.125]){ext([[-.055,.29],[.05,.275],[.30,.335],[.56,.36],[.58,.47],[.44,.475],[.22,.41],[.03,.37],[-.055,.355]],.034,satin,z,.009)}
ext([[.27,.35],[.45,.36],[.45,.46],[.34,.44]],.24,satin,0,.01);
lathe([[.095,-.012],[.105,-.012],[.105,.012],[.095,.012],[.095,-.012]],dark,V(0,.32,.155));
for(let i=0;i<5;i++){const a=i/5*6.283;tube(V(0,.32,.155),V(Math.cos(a)*.097,.32+Math.sin(a)*.097,.155),.008,dark)}
tube(V(-.005,.424,.155),V(.56,.465,.155),.007,dark);tube(V(-.005,.216,.155),V(.56,.375,.155),.007,dark);
// motor + battery
add(new THREE.CylinderGeometry(.125,.125,.27,96),satin,V(.60,.42,0),[Math.PI/2,0,0]);
lathe([[0,-.01],[.085,-.01],[.095,0],[.095,.01],[.11,.012]],metal,V(.60,.42,.135));
for(let i=0;i<4;i++)lathe([[.03+.017*i,.148],[.034+.017*i,.152],[.038+.017*i,.148]],dark,V(.60,.42,0));
ext([[.72,.285],[.95,.275],[1.055,.385],[1.09,.60],[1.0,.76],[.62,.76],[.60,.62],[.69,.50]],.25,satin,0,.022);ext([[.755,.30],[.93,.292],[1.02,.385],[1.045,.55],[.80,.60],[.72,.50]],.285,satin,0,.014);
for(let i=0;i<6;i++){const y=.345+i*.034,a=Math.max(.768-i*.006,.72+(y+.03-.50)*.8+.022),b=.972+i*.011;ext([[a,y+.018],[b,y],[b+.004,y+.011],[a-.002,y+.029]],.305,metal,0,.004)}
ext([[.60,.285],[.70,.25],[.96,.235],[1.075,.36],[1.03,.35],[.945,.272],[.72,.285]],.2,paint,0,.01);
// HYRON logo on the battery panel (original artwork) and fasteners
const badgeW=.25,badgeX=.873,badgeY=.664,badgeZ=.125;
{const k=badgeW/553.13;for(const sd of[1,-1]){const g=new THREE.Group();new SVGLoader().parse(logoSvg.replace(/currentColor/g,'#fff')).paths.forEach((p,i)=>SVGLoader.createShapes(p).forEach(sh=>{
  // the bevel is cut inwards, so the outline stays exactly the logo's
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:i===5?6:8,bevelEnabled:true,bevelThickness:2.2,bevelSize:1.9,bevelOffset:-1.9,bevelSegments:5,curveSegments:24}),i===5?markCyan:mark);m.castShadow=m.receiveShadow=true;g.add(m)}));
 g.scale.set(k*sd,-k,k*sd);g.position.set(badgeX-sd*badgeW/2,badgeY+72.51*k/2,sd*(badgeZ+2.2*k));bike.add(g)}
 for(const z of[-1,1]){for(const[x,y]of[[1.0,.735],[1.055,.60],[.765,.325],[.925,.315]])add(new THREE.CylinderGeometry(.0065,.0065,.006,6),metal,V(x,y,z*(y>.5?.1275:.1455)),[Math.PI/2,0,0]);
  for(const[x,y]of[[.545,.50],[.60,.60],[.655,.735],[1.03,.885]])add(new THREE.CylinderGeometry(.007,.007,.006,6),metal,V(x,y,z*.149),[Math.PI/2,0,0])}}
// frame spars
for(const z of[-.135,.135]){ext([[.50,.50],[.57,.47],[.66,.71],[1.06,.84],[1.09,.93],[1.0,.93],[.60,.78]],.026,paint,z,.009)}
// tank
loft([[.52,.84,.77,.055,2.6,.5],[.60,.885,.745,.095,2.8,.5],[.74,.965,.73,.125,2.7,.5],[.90,1.03,.735,.165,2.5,.52],[1.02,1.035,.77,.172,2.5,.5],[1.12,.985,.80,.135,2.6,.45],[1.20,.915,.83,.06,2.6,.45]],paint);
// side wings
for(const z of[-1,1]){const o=ext([[.80,.775],[1.08,.875],[1.245,.85],[1.175,.72],[1.085,.63],[1.10,.735]],.018,paint,z*.155,.007);o.rotation.y=z*-.05}
// seat + tail
loft([[.10,.905,.865,.075,2.8,.5],[.22,.895,.825,.105,3,.5],[.36,.85,.785,.125,3,.5],[.50,.838,.76,.115,3,.5],[.61,.86,.76,.07,2.8,.5],[.70,.83,.77,.03,2.4,.5]],seatM);
loft([[-.20,1.012,.992,.018,2.4,.5],[-.12,1.005,.95,.055,2.5,.5],[.02,.97,.885,.09,2.6,.5],[.18,.905,.815,.115,2.7,.5],[.36,.80,.745,.115,2.8,.5],[.52,.785,.71,.10,2.8,.5]],paint);
loft([[-.13,1.02,.985,.05,2.6,.5],[-.03,1.005,.94,.075,2.8,.5],[.08,.955,.90,.085,2.8,.5]],seatM);
for(const z of[-.06,.06])tube(V(.20,.80,z),V(.60,.60,z),.013,satin);
// rear shock
tube(V(.36,.44,0),V(.50,.74,0),.02,metal);for(let i=0;i<8;i++){const t=.15+i*.09;const o=add(new THREE.TorusGeometry(.036,.007,14,40),satin,V(.36+.14*t,.44+.30*t,0));o.quaternion.setFromUnitVectors(V(0,0,1),V(.14,.30,0).normalize())}
// headlight nacelle
loft([[1.10,1.045,.86,.07,3,.5],[1.18,1.05,.845,.10,3.2,.5],[1.27,1.02,.85,.098,3.4,.5],[1.325,.975,.862,.08,3.6,.5]],paint);
for(const z of[-1,1]){curve([V(1.337,.965,z*.062),V(1.343,.915,z*.074),V(1.328,.872,z*.05)],.0055,lamp)}
ext([[1.322,.905],[1.345,.905],[1.343,.93],[1.322,.93]],.085,lamp,0,.004);
loft([[1.02,1.10,1.085,.05,2.6,.5],[1.12,1.125,1.045,.07,2.8,.5],[1.23,1.065,1.02,.07,2.8,.5]],M(0x020203,.12,0,{clearcoat:1}));
for(const z of[-1,1]){curve([V(1.326,.955,z*.079),V(1.27,.968,z*.0985),V(1.20,.962,z*.103),V(1.155,.945,z*.096)],.0042,lamp)}
// bars
curve([V(1.03,1.03,-.06),V(1.02,1.07,-.12),V(.985,1.10,-.25),V(.94,1.095,-.37)],.012,satin);curve([V(1.03,1.03,.06),V(1.02,1.07,.12),V(.985,1.10,.25),V(.94,1.095,.37)],.012,satin);
for(const z of[-1,1]){tube(V(.977,1.10,z*.27),V(.937,1.095,z*.385),.0185,grip);for(let q=0;q<6;q++)tube(V(.972-q*.0055,1.0995-q*.0007,z*(.285+q*.0155)),V(.970-q*.0055,1.0993-q*.0007,z*(.290+q*.0155)),.0205,grip);curve([V(1.0,1.105,z*.25),V(1.045,1.10,z*.29),V(1.0,1.09,z*.385)],.0055,metal);
 tube(V(.50,.40,z*.13),V(.49,.40,z*.225),.012,metal);}
// tail lamp strip: brand cyan
curve([V(-.197,1.0,-.017),V(-.206,1.001,0),V(-.197,1.0,.017)],.004,cyan);
for(const z of[-1,1])curve([V(-.17,.992,z*.034),V(-.08,.972,z*.077),V(.03,.935,z*.097)],.003,cyan);

const Q=new URLSearchParams(location.search),W=+Q.get('w'),H=+Q.get('h'),N=+Q.get('n'),yaw=+(Q.get('yaw')??.36),lit=Q.get('lit')==='1',refl=Q.get('refl')==='1';
if(lit){lamp.emissiveIntensity=9;cyan.emissiveIntensity=2.2}else{lamp.color.set(0x101214);}
const cine=Q.get('cine')==='1';if(cine){paint.color.set(0x17191a);satin.color.set(0x1b1d1e);satin.metalness=.45;satin.roughness=.42;dark.color.set(0x0d0e0f);rubber.color.set(0x141516);seatM.color.set(0x111213);metal.color.set(0x74787a);disc.color.set(0x4a4d4f);mark.color.set(0xb2b7b9);markCyan.color.set(0x04a69d);markCyan.emissive.set(CY);markCyan.emissiveIntensity=.12}
const scene=new THREE.Scene();bike.position.set(-.71,0,0);
const root=new THREE.Group();root.add(bike);root.rotation.y=yaw;if(refl){root.scale.y=-1}scene.add(root);
const area=(c,i,w,h,p,t)=>{const l=new THREE.RectAreaLight(c,i,w,h);l.position.copy(p);l.lookAt(t);scene.add(l)};
const sy=refl?-1:1;const T=V(0,.6*sy,0);
area(CY,+(Q.get('back')??16),1.6,2.2,V(0,1.1*sy,-2.2),T);           // the shard behind
area(0xffffff,+(Q.get('top')??7),2.6,.5,V(.2,2.7*sy,-.5),T);        // overhead strip
area(0xffffff,+(Q.get('key')??2.2),.35,2.2,V(2.6,1.3*sy,2.2),T);      // front sliver
area(CY,+(Q.get('rim')??9),.35,2.6,V(-2.7,1.0*sy,-.5),T);area(CY,9,.35,2.6,V(2.7,1.0*sy,-.9),T);
area(0xffffff,1.5,3,.5,V(.6,2.6*sy,2.6),T);
const cam=new THREE.PerspectiveCamera(17,W/H,.1,50);cam.position.set(0,.72,7);cam.lookAt(0,refl?-.55:.58,0);
cam.lookAt(0,+(Q.get('ly')??.36),0);
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W,H);r.setClearAlpha(0);r.toneMapping=THREE.NeutralToneMapping;document.body.style.margin=0;document.body.append(r.domElement);
scene.background=null;
// a soft lamp just above the badge: falls off across the letters and casts their shadow on the panel
if(cine&&!refl){r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const s=new THREE.SpotLight(0xffffff,+(Q.get('bl')??1.2),0,.5,1,2);s.position.set(badgeX-.16,badgeY+.30,badgeZ+.24);s.target.position.set(badgeX+.01,badgeY-.01,badgeZ);bike.add(s,s.target);
 s.castShadow=true;s.shadow.mapSize.set(4096,4096);s.shadow.camera.near=.1;s.shadow.camera.far=1.2;s.shadow.radius=5;s.shadow.bias=-.0004;bike.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}

// studio environment: emissive panels only, so reflections read as softboxes
const env=new THREE.Scene();const pan=(c,i,w,h,p)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));p.y*=sy;m.position.copy(p);m.lookAt(0,0,0);env.add(m)};
pan(CY,+(Q.get('eb')??5),3.2,4,V(0,1.2,-5));pan(0xffffff,+(Q.get('et')??5),6,.7,V(0,5,-.6));pan(0xffffff,+(Q.get('ek')??2.5),.5,4,V(4.5,1.5,3));pan(CY,3,.5,4,V(-5,1.2,1));pan(0xffffff,+(Q.get('ef')??1.3),5,.5,V(0,2.6,5));
if(cine){pan(0xffffff,4.2,5,1.6,V(-1,5,3));pan(0xffffff,1.1,2.4,3,V(4.5,2,4));pan(0xdffffc,.5,8,2,V(0,3,7));pan(0xffffff,.55,7,.35,V(0,.5,6));area(0xffffff,3.4,3,1,V(-.3,2.7,2.2),T);area(0xe6fffd,1.3,1.2,2,V(2.6,1.4,2.8),T)}
const pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(env,.008).texture;
const gl=r.getContext(),di=gl.getExtension('WEBGL_debug_renderer_info');console.log(gl.getParameter(di.UNMASKED_RENDERER_WEBGL));

if(Q.get('mask')==='1'){scene.environment=null;scene.traverse(o=>{if(o.isLight)o.intensity=0})}
const K=Q.get('spin')==='1'?30:1;
if(K===1){r.render(scene,cam);window.done={s:1,ms:performance.now(),url:r.domElement.toDataURL('image/png')}}
else{ // average one 72 degree spoke period into motion blur (premultiplied)
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});const acc=new Float32Array(W*H*4);
 for(let k=0;k<K;k++){spinners.forEach(g=>g.rotation.z=-k/K*Math.PI*2/5);r.render(scene,cam);x.clearRect(0,0,W,H);x.drawImage(r.domElement,0,0);const d=x.getImageData(0,0,W,H).data;for(let i=0;i<d.length;i+=4){const a=d[i+3];if(!a)continue;acc[i]+=d[i]*a;acc[i+1]+=d[i+1]*a;acc[i+2]+=d[i+2]*a;acc[i+3]+=a}}
 const o=x.createImageData(W,H);for(let i=0;i<acc.length;i+=4){const a=acc[i+3];if(!a)continue;o.data[i]=acc[i]/a;o.data[i+1]=acc[i+1]/a;o.data[i+2]=acc[i+2]/a;o.data[i+3]=a/K}
 x.putImageData(o,0,0);window.done={s:K,ms:performance.now(),url:c.toDataURL('image/png')}}
