/* GOALKEEPER SIMULATOR - MOTOR (físicas, controles, cámara, modos de juego, menús). */

const $=s=>document.querySelector(s),R=(a,b)=>a+Math.random()*(b-a),S=()=>Math.random()<.5?-1:1,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ld=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let ST=ld('gs_st',{saves:0,goals:0,pk:0,pkf:0,best:0,matches:0,cs:0}),CF=ld('gs_cf',{name:'Muralla',num:1,kit:0,glove:0,boot:0,skin:1,sound:1,weather:0,stad:0,cam:1,fp:0,myT:0,opT:1});
let ac;const beep=(f,d)=>{if(!CF.sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.08;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}};
let AG;function amb(){if(!CF.sound||AG)return;try{ac=ac||new AudioContext();const n=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=n;s.loop=true;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=700;AG=ac.createGain();AG.gain.value=.035;s.connect(f);f.connect(AG);AG.connect(ac.destination);s.start()}catch(e){}}
function roar(a){if(!AG||!CF.sound)return;const t=ac.currentTime;AG.gain.cancelScheduledValues(t);AG.gain.setValueAtTime(AG.gain.value,t);AG.gain.linearRampToValueAtTime(.035+a*.2,t+.25);AG.gain.linearRampToValueAtTime(.035,t+2.2)}
/* ===== ESCENA ===== */
const rd=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true}),sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.1,200);
function rs(){const w=innerWidth,h=innerHeight;rd.setPixelRatio(Math.min(devicePixelRatio,2));rd.setSize(w,h);cam.aspect=w/h;cam.fov=cl(2*Math.atan(Math.tan(.62)/cam.aspect)*180/Math.PI,45,95);cam.updateProjectionMatrix()}
addEventListener('resize',rs);rs();
const mt=c=>new THREE.MeshLambertMaterial({color:c});
let SG,crowd,cm=[],rain,KG,arms=[],hid=[];
function build0(){
 if(SG)sc.remove(SG);SG=new THREE.Group();sc.add(SG);
 const st=GAME.stadiums[CF.stad],w=CF.weather,night=w==3;
 sc.background=new THREE.Color([0x87ceeb,0x6d7b88,0xb8c2c8,0x0a1228][w]);
 sc.fog=w==1?new THREE.Fog(0x6d7b88,25,90):w==2?new THREE.Fog(0xb8c2c8,10,55):null;
 SG.add(new THREE.HemisphereLight(0xffffff,0x335533,night?.5:.95));
 const dl=new THREE.DirectionalLight(0xffffff,night?.6:.55);dl.position.set(10,20,10);SG.add(dl);
 const pl=(w,d,x,y,z,c,b)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),b?new THREE.MeshBasicMaterial({color:c}):mt(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);SG.add(m)};
 const gc=new THREE.Color(st.g).multiplyScalar(night?.65:1);
 pl(90,110,0,0,-45,gc);
 for(let i=0;i<6;i++)pl(90,7,0,.005,-3.5-14*i,gc.clone().multiplyScalar(1.12));
 const ln=(x,z,a,b)=>pl(a,b,x,.02,z,0xffffff,1);
 ln(0,0,60,.12);ln(0,-16.5,40.3,.12);ln(-20.15,-8.25,.12,16.5);ln(20.15,-8.25,.12,16.5);ln(0,-5.5,18.3,.12);ln(-9.15,-2.75,.12,5.5);ln(9.15,-2.75,.12,5.5);ln(0,-11,.4,.4);
 const wm=mt(0xffffff),cy=(r,h,x,y,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),wm);m.position.set(x,y,0);m.rotation.z=rz||0;SG.add(m)};
 cy(.06,2.5,-3.66,1.22);cy(.06,2.5,3.66,1.22);cy(.06,7.4,0,2.44,Math.PI/2);
 const net=new THREE.Mesh(new THREE.BoxGeometry(7.32,2.44,1.8),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.3}));net.position.set(0,1.22,.9);SG.add(net);
 for(let r=0;r<12;r++){const h=.55+r*.7,b=new THREE.Mesh(new THREE.BoxGeometry(66,h,.8),mt(0x555b66));b.position.set(0,h/2,-44-r*.8);SG.add(b)}
 crowd=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.9,.4),new THREE.MeshLambertMaterial(),360);cm=[];let n=0;
 for(let r=0;r<12;r++)for(let c=0;c<30;c++){cm.push([-29+c*2+(r%2),1+r*.7,-44.4-r*.8,R(0,6)]);crowd.setColorAt(n++,new THREE.Color(st.crowd[Math.random()*st.crowd.length|0]))}
 SG.add(crowd);
 rain=null;if(w==1){const g=new THREE.BufferGeometry(),a=new Float32Array(2100);for(let i=0;i<700;i++){a[i*3]=R(-15,15);a[i*3+1]=R(0,15);a[i*3+2]=R(-30,4)}g.setAttribute('position',new THREE.BufferAttribute(a,3));rain=new THREE.Points(g,new THREE.PointsMaterial({color:0xaaccff,size:.07}));SG.add(rain)}
}
/* ===== PARTIDO 11v11 ===== */
const FM=[[-18,22],[-6,22],[6,22],[18,22],[-22,40],[-8,40],[8,40],[22,40],[-8,58],[8,58]];
const V=(x,y,z)=>new THREE.Vector3(x,y,z),cp=V(0,0,0),cq=new THREE.Quaternion();
function build(f){build0();
 SG.children.filter(o=>o.geometry&&o.geometry.parameters&&o.geometry.parameters.width==66).forEach(o=>SG.remove(o));
 const st=GAME.stadiums[CF.stad],night=CF.weather==3,gc=new THREE.Color(st.g).multiplyScalar(night?.65:1);
 const pl=(w,d,x,y,z,c,b)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),b?new THREE.MeshBasicMaterial({color:c}):mt(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);SG.add(m)};
 pl(90,40,0,0,-120,gc);for(let i=6;i<10;i++)pl(90,7,0,.005,-3.5-14*i,gc.clone().multiplyScalar(1.12));
 const ln=(x,z,a,b)=>pl(a,b,x,.02,z,0xffffff,1);
 ln(-34,-52.5,.12,105);ln(34,-52.5,.12,105);ln(0,0,68,.12);ln(0,-105,68,.12);ln(0,-52.5,68,.12);
 ln(0,-88.5,40.3,.12);ln(-20.15,-96.75,.12,16.5);ln(20.15,-96.75,.12,16.5);ln(0,-99.5,18.3,.12);ln(-9.15,-102.25,.12,5.5);ln(9.15,-102.25,.12,5.5);ln(0,-94,.4,.4);
 const rg=new THREE.Mesh(new THREE.RingGeometry(9.05,9.2,48),new THREE.MeshBasicMaterial({color:0xffffff}));rg.rotation.x=-Math.PI/2;rg.position.set(0,.02,-52.5);SG.add(rg);
 const wm=mt(0xffffff),cy=(h,x,y,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,h,8),wm);m.position.set(x,y,-105);m.rotation.z=rz||0;SG.add(m)};
 cy(2.5,-3.66,1.22);cy(2.5,3.66,1.22);cy(7.4,0,2.44,Math.PI/2);
 const net=new THREE.Mesh(new THREE.BoxGeometry(7.32,2.44,1.8),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.3}));net.position.set(0,1.22,-105.9);SG.add(net);
 stad();
 
 
}
function human(o,k){const g=new THREE.Group(),d=k?-1:1,M=c=>c.isMaterial?c:mt(c),
 B=(w,h,e,c,x,y,z,p)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,e),M(c));m.position.set(x,y,z);(p||g).add(m);return m},
 C=(r,h,c,x,y,p)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,h,10),M(c));m.position.set(x,y,0);(p||g).add(m);return m},
 S=(r,c,x,y,z,p)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,12,10),M(c));m.position.set(x,y,z);(p||g).add(m);return m},
 sh=mt(o.shirt),so=mt(o.sock),sk=mt(o.skin);
 {const tg=new THREE.CylinderGeometry(.356,.3,.52,4);tg.rotateY(Math.PI/4);const tq=new THREE.Mesh(tg,sh);tq.scale.z=.58;tq.position.set(0,1.25,0);g.add(tq)}C(.08,.03,o.collar||0xf2f2f2,0,1.51);B(.44,.2,.27,o.shorts,0,.93,0);C(.055,.12,sk,0,1.55);S(.14,sk,0,1.7,0);
 const hr=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8,0,6.283,0,1.35),M(o.hair));hr.position.set(0,1.71,-d*.015);g.add(hr);
 [-1,1].forEach(s=>B(.03,.03,.02,0x111111,s*.055,1.68,d*.13));
 g.userData.a=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.32,1.45,0);g.add(p);S(.065,sh,0,0,0,p);if(k){C(.058,.3,sh,0,-.15,p);C(.05,.3,sh,0,-.44,p);C(.056,.04,sh,0,-.58,p)}else{const sl=new THREE.Mesh(new THREE.CylinderGeometry(.06,.072,.19,10),sh);sl.position.set(0,-.1,0);p.add(sl);C(.05,.12,sk,0,-.25,p);C(.045,.3,sk,0,-.44,p)}const hm=k?mt(o.glove):sk,q=k?1.4:1,hb=(w,h,e,x,yy,rz)=>{const m=B(w*q,h*q,e*q,hm,x*q,-.6-yy*q,0,p);m.rotation.z=rz||0};if(k)C(.06,.05,hm,0,-.6,p);hb(.1,.1,.05,0,.05);[[-.036,.075],[-.012,.09],[.012,.082],[.036,.065]].forEach(f=>hb(.022,f[1],.03,f[0],.1+f[1]/2));hb(.025,.07,.03,-s*.065,.08,-s*.6);return p});
 g.userData.l=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.12,.85,0);g.add(p);C(.08,.42,sk,0,-.21,p);C(.065,.38,so,0,-.6,p);const sg=new THREE.Mesh(new THREE.CylinderGeometry(.097,.12,.34,12),M(o.shorts));sg.position.set(0,-.1,0);p.add(sg);B(.014,.28,.09,sh,s*.119,-.1,0,p);B(.12,.08,.26,o.boot,0,-.82,d*.05,p);return p});
 if(!k){const sd=new THREE.Mesh(new THREE.PlaneGeometry(1,1),smat());sd.rotation.x=-Math.PI/2;sd.position.y=.03;g.add(sd)}g.userData.m=[sh,so];return g}
const od=new THREE.Object3D();let fr=0;
function rr(hx,hz,r){const s=new THREE.Shape();s.moveTo(-hx+r,-hz);s.lineTo(hx-r,-hz);s.quadraticCurveTo(hx,-hz,hx,-hz+r);s.lineTo(hx,hz-r);s.quadraticCurveTo(hx,hz,hx-r,hz);s.lineTo(-hx+r,hz);s.quadraticCurveTo(-hx,hz,-hx,hz-r);s.lineTo(-hx,-hz+r);s.quadraticCurveTo(-hx,-hz,-hx+r,-hz);return s}
function ring(hx,hz,r,w,h,y,mat){const s=rr(hx+w,hz+w,r+w);s.holes.push(new THREE.Path(rr(hx,hz,r).getPoints(32)));const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}),mat);m.rotation.x=-Math.PI/2;m.position.set(0,y,-52.5);SG.add(m)}
let NETS=[];const tmp=new THREE.Vector3();
function netStep(dt){const h=Math.min(dt,.033);for(const t of NETS){if(!t.on)continue;let e=0;const a=t.m.geometry.attributes.position,W=t.nx+1,d=t.d,v=t.v;
 for(let iy=1;iy<t.ny;iy++)for(let ix=1;ix<t.nx;ix++){const i=iy*W+ix;v[i]+=(-9*d[i]+100*(d[i-1]+d[i+1]+d[i-W]+d[i+W]-4*d[i])-2.2*v[i])*h}
 for(let iy=1;iy<t.ny;iy++)for(let ix=1;ix<t.nx;ix++){const i=iy*W+ix;d[i]+=v[i]*h;a.setZ(i,d[i]);e+=Math.abs(d[i])+Math.abs(v[i])}
 a.needsUpdate=true;if(e<.02){t.on=0;d.fill(0);v.fill(0);for(let i=0;i<a.count;i++)a.setZ(i,0)}}}
function netBall(t,b,h){tmp.copy(b);t.m.worldToLocal(tmp);const r=.11;
 if(Math.abs(tmp.x)>t.w/2+.1||Math.abs(tmp.y)>t.h/2+.1)return;
 const s=t.out*tmp.z,pen=s+r;if(pen<=0||s>1.2)return;
 const vn=B.v.dot(t.n);if(vn>0)B.v.addScaledVector(t.n,-(1100*pen+9*vn)*h);B.v.multiplyScalar(1-1.2*h);
 if(pen>.9){b.addScaledVector(t.n,-(pen-.9));const v2=B.v.dot(t.n);if(v2>0)B.v.addScaledVector(t.n,-v2)}
 const p=Math.min(pen,.9)*t.out,W=t.nx+1;t.on=1;
 for(let iy=1;iy<t.ny;iy++)for(let ix=1;ix<t.nx;ix++){const x=-t.w/2+ix*t.w/t.nx,y=t.h/2-iy*t.h/t.ny,q=Math.exp(-((x-tmp.x)**2+(y-tmp.y)**2)/.5)*p,i=iy*W+ix;if(Math.abs(q)>Math.abs(t.d[i]))t.d[i]=q}}
function mkNet(z0,d,ph){if(ph)NETS=[];
 const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(32,32);x.moveTo(32,0);x.lineTo(0,32);x.stroke();
 const mat=(w,h)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/.22,h/.22);return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false})};
 const pn=(w,h,m,px,py,pz,rx,ry,out)=>{const nx=ph?Math.round(w/.3):1,ny=ph?Math.round(h/.3):1,p=new THREE.Mesh(new THREE.PlaneGeometry(w,h,nx,ny),m);p.position.set(px,py,pz);p.rotation.set(rx||0,ry||0,0);SG.add(p);if(ph)NETS.push({m:p,w,h,nx,ny,d:new Float32Array((nx+1)*(ny+1)),v:new Float32Array((nx+1)*(ny+1)),out,n:new THREE.Vector3(0,0,out).applyQuaternion(p.quaternion),on:0})};
 pn(7.32,2.44,mat(7.32,2.44),0,1.22,z0+d*1.8,0,0,1);
 for(const s of[-1,1])pn(1.8,2.44,mat(1.8,2.44),s*3.66,1.22,z0+d*.9,0,Math.PI/2,s);
 pn(7.32,1.8,mat(7.32,1.8),0,2.44,z0+d*.9,-Math.PI/2,0,1);
 const wm=mt(0xe8e8e8),bar=(h,bx,by,bz,rx,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,h,6),wm);m.position.set(bx,by,bz);m.rotation.set(rx||0,0,rz||0);SG.add(m)};
 for(const s of[-1,1]){bar(1.8,s*3.66,2.44,z0+d*.9,Math.PI/2);bar(2.44,s*3.66,1.22,z0+d*1.8)}
 bar(7.32,0,2.44,z0+d*1.8,0,Math.PI/2)}
let SKY;const SKT={};
function skyDome(w){if(SKY){sc.remove(SKY);SKY=null}if(w==2)return;
 const P=[{z:[47,127,208],h:[223,240,255],t:.52,c:[255,255,255]},{z:[88,98,110],h:[165,174,182],t:.3,c:[158,166,174]},0,{z:[3,5,13],h:[26,42,74],t:.6,c:[42,54,80]}][w];
 if(!SKT[w]){const W=512,H=256,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),im=x.createImageData(W,H),G=[];
  for(let o=0;o<5;o++){const a=4<<o,b=2<<o;G.push({a,b,v:Float32Array.from({length:a*b},Math.random)})}
  const nz=(u,v)=>{let acc=0,am=.5,tt=0;for(const g of G){const X=u*g.a,Y=v*g.b,x0=Math.floor(X),y0=Math.floor(Y),fx=X-x0,fy=Y-y0,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),xa=((x0%g.a)+g.a)%g.a,xb=(xa+1)%g.a,ya=Math.min(y0,g.b-1),yb=Math.min(ya+1,g.b-1),p=g.v[ya*g.a+xa],q=g.v[ya*g.a+xb],r=g.v[yb*g.a+xa],s2=g.v[yb*g.a+xb],tp=p+(q-p)*sx,bt=r+(s2-r)*sx;acc+=am*(tp+(bt-tp)*sy);tt+=am;am*=.5}return acc/tt};
  for(let j=0;j<H;j++){const e=Math.max(0,1-j/(H/2)),m=Math.pow(e,.55);for(let i=0;i<W;i++){const k=(j*W+i)*4;let R=P.h[0]+(P.z[0]-P.h[0])*m,Gc=P.h[1]+(P.z[1]-P.h[1])*m,B=P.h[2]+(P.z[2]-P.h[2])*m;
   if(j<H/2){const n=nz(i/W,j/(H/2)),al=Math.min(1,Math.max(0,(n-P.t)/.22))*Math.min(1,e*4+.15);if(al>0){const lit=Math.min(1.08,Math.max(.62,.88+(n-nz(i/W,(j+4)/(H/2)))*5));R+=(P.c[0]*lit-R)*al;Gc+=(P.c[1]*lit-Gc)*al;B+=(P.c[2]*lit-B)*al}}
   im.data[k]=R;im.data[k+1]=Gc;im.data[k+2]=B;im.data[k+3]=255}}
  x.putImageData(im,0,0);SKT[w]=new THREE.CanvasTexture(cv)}
 SKY=new THREE.Mesh(new THREE.SphereGeometry(190,32,16),new THREE.MeshBasicMaterial({map:SKT[w],side:THREE.BackSide,fog:false,depthWrite:false}));SKY.renderOrder=-1;sc.add(SKY)}
function stad(){
 const st=GAME.stadiums[CF.stad],NT=8,W=1.3,hx0=38,hz0=60,r0=12;
 if(crowd)SG.remove(crowd);
 SG.children.filter(o=>o.geometry&&o.geometry.parameters&&o.geometry.parameters.width==7.32&&o.geometry.parameters.height==2.44).forEach(o=>SG.remove(o));
 mkNet(0,1,1);mkNet(-105,-1);
 const gd=new THREE.Mesh(new THREE.PlaneGeometry(500,500),mt(0x2a2f36));gd.rotation.x=-Math.PI/2;gd.position.set(0,-.05,-52.5);SG.add(gd);
 const cn=mt(0x6b7280);cm=[];
 for(let i=0;i<NT;i++){const hx=hx0+i*W,hz=hz0+i*W,r=r0+i*W,h=.6+i*.8;ring(hx,hz,r,W,h,0,cn);
  const pts=rr(hx+W/2,hz+W/2,r+W/2).getSpacedPoints(Math.round(4*(hx+hz)/1.8));
  for(let j=0;j<pts.length-1;j++){const wx=pts[j].x,wz=-pts[j].y-52.5;cm.push([wx,h+.45,wz,R(0,6),Math.atan2(-wx,-(wz+52.5))])}}
 crowd=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.9,.4),new THREE.MeshLambertMaterial(),cm.length);
 cm.forEach((c,i)=>{crowd.setColorAt(i,new THREE.Color(st.crowd[Math.random()*st.crowd.length|0]));od.position.set(c[0],c[1],c[2]);od.rotation.y=c[4];od.updateMatrix();crowd.setMatrixAt(i,od.matrix)});od.rotation.y=0;SG.add(crowd);
 const ox=hx0+NT*W,oz=hz0+NT*W,or=r0+NT*W;
 ring(ox,oz,or,1,st.roof?15.5:10,0,mt(st.wall||0xcccccc));
 if(st.roof)ring(hx0+3,hz0+3,r0+3,ox+1-(hx0+3)+3,.7,15.5,mt(st.roof));
 if(st.arch){const q=rr(ox+1,oz+1,or+1).getSpacedPoints(150),n=q.length-1,ar=new THREE.InstancedMesh(new THREE.BoxGeometry(2,3.2,.4),new THREE.MeshBasicMaterial({color:0x2a2118}),n*2);
  for(let k=0;k<2;k++)for(let j=0;j<n;j++){const wx=q[j].x,wz=-q[j].y-52.5;od.position.set(wx,k?7.8:3,wz);od.rotation.set(0,Math.atan2(wx,wz+52.5),0);od.updateMatrix();ar.setMatrixAt(k*n+j,od.matrix)}SG.add(ar);od.rotation.set(0,0,0)}
 {const gt=document.createElement('canvas');gt.width=gt.height=128;const gx=gt.getContext('2d');gx.fillStyle='#e6e6e6';gx.fillRect(0,0,128,128);
  for(let i=0;i<900;i++){gx.fillStyle=Math.random()<.5?'rgba(255,255,255,.5)':'rgba(120,120,120,.35)';gx.fillRect(Math.random()*128,Math.random()*128,1.5,4)}
  const gtex=new THREE.CanvasTexture(gt);gtex.wrapS=gtex.wrapT=THREE.RepeatWrapping;
  SG.children.filter(o=>o.geometry&&o.geometry.parameters&&o.geometry.parameters.width==90).forEach(o=>{const t=gtex.clone();t.needsUpdate=true;t.repeat.set(30,o.geometry.parameters.height/3);o.material.map=t;o.material.needsUpdate=true});
  const bc=document.createElement('canvas');bc.width=256;bc.height=32;const bx=bc.getContext('2d');bx.fillStyle='#10203c';bx.fillRect(0,0,256,32);bx.fillStyle='#fff';bx.font='bold 20px sans-serif';bx.textAlign='center';bx.fillText('GOALKEEPER SIM',128,23);bx.fillStyle='#22d3a0';bx.fillRect(0,28,256,4);
  const bd=(w,x,z,ry)=>{const t=new THREE.CanvasTexture(bc);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/7.2,1);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,.9),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,.45,z);m.rotation.y=ry;SG.add(m)};
  bd(105,-35.4,-52.5,Math.PI/2);bd(105,35.4,-52.5,-Math.PI/2);bd(70,0,5.2,0);bd(70,0,-110.2,0);
  const fm=mt(0xffffff),rm=new THREE.MeshBasicMaterial({color:0xff3030,side:THREE.DoubleSide});
  for(const sx of[-1,1])for(const z of[0,-105]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1.5,6),fm);p.position.set(sx*34,.75,z);SG.add(p);const f=new THREE.Mesh(new THREE.PlaneGeometry(.4,.3),rm);f.position.set(sx*34+.2,1.35,z);SG.add(f)}
  skyDome(CF.weather)}
 for(const sx of[-1,1])for(const sz of[-1,1]){const x=sx*(ox+3),z=-52.5+sz*(oz-4),t=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,30,8),mt(0x888c94)),l=new THREE.Mesh(new THREE.BoxGeometry(7,3,.6),new THREE.MeshBasicMaterial({color:0xfff6c8}));t.position.set(x,15,z);l.position.set(x,31,z);l.rotation.y=Math.atan2(-x,-(z+52.5));SG.add(t,l)}
}
function mkP(c,sk){return human({shirt:c,shorts:0xf5f5f5,sock:c,boot:0x111111,skin:sk,hair:[0x1a1a1a,0x5a3a1a,0xc9a227,0x8b4513][Math.random()*4|0]})}
/*function mkPOld(c,sk){const g=new THREE.Group(),a=(geo,m,x,y,p)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,0);(p||g).add(o)};
 a(new THREE.BoxGeometry(.5,.6,.3),mt(c),0,1.15);a(new THREE.SphereGeometry(.15,8,8),mt(sk),0,1.6);
 g.userData.l=[-1,1].map(s=>{const p=new THREE.Group();p.position.set(s*.13,.85,0);g.add(p);a(new THREE.BoxGeometry(.18,.85,.2),mt(0xeeeeee),0,-.42,p);return p});return g}*/
function mkMatch(){const my=GAME.teams[CF.myT],op=GAME.teams[CF.opT],P=[];
 const add=(t,x,d,c,gk)=>{const m=mkP(c,GAME.skins[Math.random()*3|0][1]);SG.add(m);P.push({m,t,x,d,gk,sp:0,ph:R(0,6)})};
 FM.forEach(f=>add(0,f[0],f[1],my.c));FM.forEach(f=>add(1,f[0],f[1],op.c));add(1,0,2,0xfdd835,1);G.pl=P}
function mv(p,tx,tz,sp,dt){const o=p.m.position,dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz);let s=0;if(d>.2&&sp>0){s=Math.min(sp*dt,d);o.x+=dx/d*s;o.z+=dz/d*s;p.m.rotation.y=Math.atan2(dx,dz)}
 p.sp+=((dt?s/dt:0)-p.sp)*.15;p.ph+=dt*p.sp*1.5;const a=Math.sin(p.ph)*.8*Math.min(1,p.sp/4);p.m.userData.l[0].rotation.x=a;p.m.userData.l[1].rotation.x=-a;const ar=p.m.userData.a;ar[0].rotation.x=-a*.8;ar[1].rotation.x=a*.8}
function kickoff(t,msg){const g=G,P=g.pl;
 P.forEach(p=>{if(p.gk)p.m.position.set(0,0,-103.5);else p.m.position.set(p.x,0,p.t?-105+p.d*.85:-p.d*.85)});
 const f=P.findIndex(p=>p.t==t&&!p.gk&&p.d==58);P[f].m.position.set(0,0,t?-53.5:-51.5);
 g.car=f;g.team=t;g.pass=null;B.p.set(0,.11,-52.5);B.v.set(0,0,0);ph('play');g.wait=2.2;g.pt=1.5;K.x=0;ban(msg||'Saque de centro','','#fff')}
function resume(){const g=G,P=g.pl;let f=-1,m=1e9;P.forEach((p,i)=>{if(p.t==0&&!p.gk){const d=Math.hypot(p.m.position.x,p.m.position.z+14);if(d<m){m=d;f=i}}});g.car=f;g.team=0;g.pass=null;ph('play');g.wait=.9;g.pt=1.5}
function pass(){const g=G,P=g.pl,o=P[g.car].m.position,pg=g.team?o.z:-o.z;
 const c2=P.map((p,i)=>i).filter(i=>{const p=P[i];if(i==g.car||p.t!=g.team||p.gk)return false;const d=Math.hypot(p.m.position.x-o.x,p.m.position.z-o.z),pp=g.team?p.m.position.z:-p.m.position.z;return d>6&&d<30&&pp>pg-6});
 g.pt=R(1,2.2);if(!c2.length)return;let to=c2[Math.random()*c2.length|0];
 if(Math.random()>.82+(GAME.teams[g.team?CF.opT:CF.myT].s-.8)*.3){let md=1e9;P.forEach((p,i)=>{if(p.t!=g.team&&!p.gk){const d=Math.hypot(p.m.position.x-P[to].m.position.x,p.m.position.z-P[to].m.position.z);if(d<md){md=d;to=i}}})}
 const e=P[to].m.position,a=B.p.clone(),b=V(e.x,.11,e.z+(g.team?.5:-.5));g.pass={a,b,to,t:0,d:Math.max(.4,a.distanceTo(b)/17),h:.5}}
function attack(c){const dist=-c.m.position.z;let ty;if(dist<20&&Math.random()<.06){ty='penalty';ban('¡PENAL!','','#ffd23f')}else ty=dist>16?['power','placed','ground','curve'][Math.random()*4|0]:pick();shoot(ty,ty=='penalty'?null:{x:c.m.position.x,z:c.m.position.z})}
function mStep(dt){const g=G,P=g.pl;if(g.so)return;
 const my=GAME.teams[CF.myT],op=GAME.teams[CF.opT],play=g.ph=='play'&&g.t>g.wait,car=g.car>=0?P[g.car]:null;
 g.hu=(g.hu||0)-dt;if(g.hu<=0){g.hu=.5;hud()}
 let pr=-1,md=1e9;
 if(play&&car)P.forEach((p,i)=>{if(p.t!=g.team&&!p.gk){const d=Math.hypot(p.m.position.x-B.p.x,p.m.position.z-B.p.z);if(d<md){md=d;pr=i}}});
 const sh=(B.p.z+52.5)*.45;
 P.forEach((p,i)=>{const o=p.m.position;let tx,tz,sp=5.6;
  if(p.gk){tx=cl(B.p.x*.3,-3,3);tz=-103.5;sp=4}
  else{tx=cl(p.x*1.1+B.p.x*.25,-32,32);tz=cl((p.t?-105+p.d:-p.d)+sh,-101,-4)}
  if(i==g.car){if(g.ph=='play'&&!g.pass){tx=cl(o.x*.98,-14,14);tz=g.team?-2:-103;sp=6.3}else{tx=o.x;tz=o.z}}
  else if(i==pr){tx=B.p.x;tz=B.p.z;sp=6}
  mv(p,tx,tz,g.ph=='play'&&g.t<g.wait?0:sp,dt)});
 if(g.ph=='mshot'){const m=g.ms;m.t+=dt;const q=Math.min(1,m.t/m.d);B.p.lerpVectors(m.a,m.b,q);B.p.y+=Math.sin(q*Math.PI)*.8;
  if(q>=1){if(m.goal){g.sc[0]++;beep(700,.4);hud();kickoff(1,'¡GOL de '+my.n+'!')}else{ban('El portero rival ataja','','#ddd');g.car=P.findIndex(p=>p.t==1&&!p.gk&&p.d==22);g.team=1;ph('play');g.wait=1;g.pt=1.5}}return}
 if(g.ph!='play')return;
 if(g.pass){const a=g.pass,q=Math.min(1,(a.t+=dt)/a.d);B.p.lerpVectors(a.a,a.b,q);B.p.y=.11+Math.sin(q*Math.PI)*a.h;if(q>=1){g.car=a.to;g.team=P[a.to].t;g.pass=null;g.pt=R(1,2.2)}}
 else if(car){B.p.set(car.m.position.x,.11,car.m.position.z+(g.team?.7:-.7));B.v.set(0,0,0)}
 if(!play)return;
 g.min+=dt*.9;
 if(!g.pass&&car){const cz=car.m.position.z;
  if(pr>=0&&md<1.6&&Math.random()<dt*.8){g.car=pr;g.team=P[pr].t;g.pt=R(1,2)}
  else if((g.pt-=dt)<=0)pass();
  else if(g.team==1&&cz>-27&&Math.random()<dt*1.1)attack(car);
  else if(g.team==0&&cz<-78&&Math.random()<dt*1.1){const gl=Math.random()<cl(.3+(my.s-op.s)*1.5,.1,.65);g.ms={a:B.p.clone(),b:V(R(-3.2,3.2),gl?R(.3,2.2):R(.5,1.5),-105),t:0,d:.9,goal:gl};ph('mshot');beep(300,.1)}}
 if(g.min>=45&&!g.half){g.half=1;kickoff(1,'Segundo tiempo');return}
 if(g.min>=90)endM()}
function mkKeeper(){
 if(KG)sc.remove(KG);arms=[];hid=[];
 const kit=GAME.kits[CF.kit][1],gl=GAME.gloves[CF.glove][1],bt=GAME.boots[CF.boot][1],sk=GAME.skins[CF.skin][1];
 KG=human({shirt:kit,shorts:0x111111,sock:kit,boot:bt,skin:sk,hair:0x2b1b10,glove:gl},1);arms=KG.userData.a;
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.textAlign='center';x.fillStyle='#fff';x.strokeStyle='rgba(0,0,0,.65)';x.lineJoin='round';x.lineWidth=7;
 x.font='bold 44px sans-serif';const nm=CF.name.toUpperCase().slice(0,12);x.strokeText(nm,128,60,200);x.fillText(nm,128,60,200);
 x.font='bold 150px sans-serif';x.lineWidth=9;x.strokeText(CF.num,128,210);x.fillText(CF.num,128,210);
 const pn=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}));pn.position.set(0,1.27,.165);KG.add(pn);
 KG.children.forEach(o=>{if(!arms.includes(o))hid.push(o)});sc.add(KG)}
/*function mkKeeperOld(){
 if(KG)sc.remove(KG);KG=new THREE.Group();arms=[];hid=[];
 const kc=GAME.kits[CF.kit][1],gl=GAME.gloves[CF.glove][1],bt=GAME.boots[CF.boot][1],sk=GAME.skins[CF.skin][1];
 const add=(g,m,x,y,z,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);(p||KG).add(o);if(!p)hid.push(o);return o};
 add(new THREE.BoxGeometry(.6,.8,.3),mt(kc),0,1.2,0);add(new THREE.BoxGeometry(.6,.4,.3),mt(0x111111),0,.7,0);
 for(const s of[-1,1]){add(new THREE.CylinderGeometry(.09,.09,.5),mt(sk),s*.15,.27,0);add(new THREE.BoxGeometry(.18,.1,.3),mt(bt),s*.15,.05,-.05);
  const a=new THREE.Group();a.position.set(s*.4,1.5,0);KG.add(a);add(new THREE.CylinderGeometry(.08,.08,.6),mt(kc),0,-.3,0,a);add(new THREE.SphereGeometry(.13,8,8),mt(gl),0,-.68,0,a);arms.push(a)}
 add(new THREE.SphereGeometry(.17,12,12),mt(sk),0,1.78,0);
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fff';x.textAlign='center';x.font='bold 22px sans-serif';x.fillText(CF.name.toUpperCase().slice(0,9),64,30);x.font='bold 80px sans-serif';x.fillText(CF.num,64,110);
 add(new THREE.PlaneGeometry(.56,.56),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}),0,1.2,.16);
 sc.add(KG);
}*/
const ball=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#f6f6f6';x.fillRect(0,0,512,256);
 ['#d81e3a','#ff7a1a','#ffc928','#1b8fe0','#6a3fb5'].forEach((col,k)=>{x.strokeStyle=col;x.lineWidth=18;x.globalAlpha=.92;x.beginPath();for(let i=0;i<=512;i+=8){const y=40+k*34+Math.sin(i/512*Math.PI*4+k*.9)*26;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke()});
 x.globalAlpha=.3;x.strokeStyle='#444';x.lineWidth=2;for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64+32,256);x.stroke()}
 return new THREE.Mesh(new THREE.SphereGeometry(.11,24,16),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}))})();sc.add(ball);
let _sm;const smat=()=>_sm||(_sm=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})})());
const kS=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.1),smat()),bS=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),smat());kS.rotation.x=bS.rotation.x=-Math.PI/2;kS.position.y=bS.position.y=.03;sc.add(kS,bS);
const shooter=human({shirt:0xcccccc,shorts:0xf5f5f5,sock:0xcccccc,boot:0x111111,skin:0xc68642,hair:0x2b1b10});sc.add(shooter);shooter.visible=false;
/* ===== ESTADO ===== */
let PZ=0,G=null,K,B={p:new THREE.Vector3(),v:new THREE.Vector3(),cx:0},I={},lk=new THREE.Vector3(0,1.1,-9);
const resetK=()=>K={x:0,zb:0,z:-.6,dive:0,dt:0,dx0:0,jt:-1,cr:0,out:0,ca:0,pu:0,cool:0};
resetK();
function ban(t,s,c){const b=$('#b');b.innerHTML=t+(s?'<small>'+s+'</small>':'');b.style.color=c||'#fff';b.style.display='block';clearTimeout(ban.t);ban.t=setTimeout(()=>b.style.display='none',1600)}
function hud(){if(!G)return;let t;if(G.mode=='s')t=`${GAME.diffs[G.d].n} · Ronda ${G.round} · Atajadas ${G.saves} · Goles ${G.goals}/5 · Racha ${G.streak} (récord ${ST.best})`;
 else{const a=GAME.teams[CF.myT],b=GAME.teams[CF.opT],ab=x=>x.ab||x.n.slice(0,3).toUpperCase();t=`<span class=sb><b>${ab(a)}</b> ${G.so?G.so.m:G.sc[0]} - ${G.so?G.so.o:G.sc[1]} <b>${ab(b)}</b><i>${G.so?'PEN':Math.min(90,G.min|0)+"'"}</i></span>`}
 $('#h').innerHTML=t+(G.cur?`<br><span style="opacity:.8">${G.cur}</span>`:'')}
/* ===== DISPAROS ===== */
function pick(){const p=Object.keys(GAME.shots).filter(k=>!GAME.shots[k].pen&&GAME.shots[k].m<=G.round);return p[Math.random()*p.length|0]}
function shoot(type,pos){
 const s=GAME.shots[type],f=s.from(),to=s.to(),sp=s.sp()*G.spd,cx=s.cx?s.cx():0;
 if(pos){f[0]=cl(pos.x,-14,14);f[2]=cl(pos.z,-27,-8);if(G.pl&&G.car>=0)G.pl[G.car].m.position.set(f[0],0,f[2]-.5)}
 const T=Math.hypot(to[0]-f[0],to[1]-f[1],f[2])/sp;
 G.sh={f,T,to,cx,type,pen:!!s.pen};
 B.v.set((to[0]-f[0]-.5*cx*T*T)/T,(to[1]-f[1]+4.9*T*T)/T,-f[2]/T);B.cx=cx;
 B.p.set(f[0],f[1],f[2]);ball.position.copy(B.p);
 const tm=G.mode=='m'?GAME.teams[CF.opT]:{c:[0xffffff,0xff4444,0x44aaff][Math.random()*3|0]};
 shooter.userData.m.forEach(m=>m.color.setHex(tm.c));shooter.visible=!pos;
 G.cur=GAME.names[Math.random()*10|0]+' · '+s.n;G.done=false;G.hit=false;G.net=false;G.pst=0;
 K.dive=0;K.jt=-1;K.out=0;resetK&&0;ph('app');hud();beep(300,.1)}
function ph(p){G.ph=p;G.t=0}
function res(kind,label){ // kind: 'save' | 'goal' | 'miss'
 G.done=true;G.last=kind;if(kind=='goal')G.net=true;const pen=G.sh.pen;
 if(kind=='save'){G.saves++;G.streak++;ST.saves++;if(G.streak>ST.best)ST.best=G.streak;if(pen){ST.pk++;ST.pkf++}ban('¡ATAJADA!',label,'#22d3a0');beep(660,.2);roar(.6)}
 else if(kind=='goal'){G.goals++;G.streak=0;ST.goals++;if(pen)ST.pkf++;ban('¡GOL!',pen?'Penal convertido':'',' #ff5252');beep(150,.4);roar(1)}
 else ban(label||'Fuera','','#ddd');
 if(G.mode=='m'){G.shots++;if(kind=='goal'){if(G.so)G.so.o++;else G.sc[1]++}}
 sv('gs_st',ST);ph('res');hud()}
function save(d,sp,dive){
 const b=B.p;let lab;
 if(K.pu>0){lab='Despeje con los puños';B.v.set((b.x-K.x||1)*4,R(5,8),-R(12,16))}
 else if(sp<17||(K.ca>0&&sp<25)){lab=dive&&d>.7?'Estirada espectacular':b.y>1.9?'Captura aérea':b.y<.4?'Atajada rasa':'Atrapada';B.v.set(0,0,0);B.cx=0}
 else{lab=dive&&d>.8?'Atajada con una mano':sp>22?'Rechazo':b.y>1.9?'Desvío':'Bloqueo';B.v.set((b.x-K.x)*3+R(-2,2),R(2,5),-sp*R(.25,.45));B.cx=0}
 res('save',lab)}
/* ===== BUCLE ===== */
function actK(k){if(!G||G.ph=='menu')return;
 if(k=='dl'||k=='dr'){if(!K.dive&&K.cool<=0){K.dive=k=='dl'?-1:1;K.dt=0;K.dx0=K.x;K.dy=J.y>.35?1:J.y<-.35?-1:0}}
 else if(k=='j'){if(K.jt<0)K.jt=0}else if(k=='ca')K.ca=.4;else if(k=='p')K.pu=.4;else if(k=='o'){if(K.out<=0)K.out=1.2}else if(k=='c')K.cr=.6}
function step(dt){
 if(!G)return;G.t+=dt;
 // arquero
 K.ca-=dt;K.pu-=dt;K.cool-=dt;K.cr-=dt;
 let jy=0,p=0;
 if(K.dive){K.dt+=dt;p=Math.min(K.dt/.3,1);K.x=cl(K.dx0+K.dive*2.6*p,-4.4,4.4);if(K.dt>1.1){K.dive=0;K.cool=.3;K.x=cl(K.x,-3.3,3.3)}}
 else{K.x=cl(K.x+cl((I.mr?1:0)-(I.ml?1:0)+J.x,-1,1)*4.5*dt,-3.3,3.3);K.zb=cl(K.zb+J.y*3*dt,0,3.2);if(G.ph=='ready'||G.ph=='res'){K.x*=1-Math.min(1,dt*1.5);if(!J.x&&!J.y)K.zb*=1-Math.min(1,dt*1.5)}}
 if(K.jt>=0){K.jt+=dt;jy=.8*Math.sin(Math.PI*K.jt/.8);if(K.jt>.8)K.jt=-1}
 if(K.out>0)K.out-=dt;
 K.z+=(-.6-(K.out>0?Math.max(K.zb,2.4):K.zb)-K.z)*Math.min(1,dt*6);
 const crh=I.c||K.cr>0;
 KG.position.set(K.x,jy,K.z);KG.rotation.z=-K.dive*(1.25-.3*(K.dy||0))*p;KG.position.y=jy+(K.dive?(.35+.35*(K.dy||0))*p:0);KG.scale.y=crh&&!K.dive?.7:1;
 {const w=!K.dive&&(Math.abs(J.x)+Math.abs(J.y)>.15||I.ml||I.mr);K.w=(K.w||0)+(w?dt*9:0);const a=w?Math.sin(K.w)*.5:0;KG.userData.l[0].rotation.x=a;KG.userData.l[1].rotation.x=-a}
 KG.updateMatrixWorld();const aim=G.ph=='fly'&&!G.done&&B.v.z>0,aw=aim?cl(1+(B.p.z-K.z)/10,0,1):0,act=(K.dive||K.jt>=0||K.ca>0||K.pu>0)?2.4:.2;
 arms.forEach((a,i)=>{const s=i?1:-1;let tg=s*act;if(aw>0){const sh=KG.localToWorld(new THREE.Vector3(s*.32,1.45,0)),ag=Math.atan2(B.p.x-sh.x,-(B.p.y-sh.y))-KG.rotation.z;tg=cl(s*.25*(1-aw)+ag*aw,-3.1,3.1)}a.rotation.z+=(tg-a.rotation.z)*.35});
 // fases
 if(G.ph=='ready'){
  if(G.mode=='s'){if(G.t>G.wait)shoot(pick())}
  else if(G.t>G.wait){
   if(G.so){shoot('penalty')}
   else{G.min+=dt*.9;const e=G.ev[0];
    if(e&&G.min>=e.m){G.ev.shift();if(e.k=='mine'){const g=Math.random()<e.p;if(g)G.sc[0]++;ban(g?'¡GOL de tu equipo!':'Tu equipo falla',e.m|0+"'",g?'#22d3a0':'#ddd');hud();G.wait=G.t+2.2}else shoot(e.k=='pen'?'penalty':pick())}
    else if(!e&&G.min>=90)endM();hud()}}
 }
 else if(G.ph=='app'){const f=G.sh.f,q=Math.min(1,G.t/.9);shooter.position.set(f[0],0,f[2]-4+3.5*q);{const w=Math.sin(G.t*12)*.8,L=shooter.userData.l,A=shooter.userData.a;L[0].rotation.x=w;L[1].rotation.x=-w;A[0].rotation.x=-w;A[1].rotation.x=w}if(G.t>.9){shooter.position.z=f[2]-.5;ph('fly');beep(220,.08);{const L=shooter.userData.l,A=shooter.userData.a;L[0].rotation.x=-1.1;L[1].rotation.x=.4;A[0].rotation.x=.7;A[1].rotation.x=-.7}}}
 else if(G.ph=='res'&&G.t>1.9){shooter.visible=false;next()}
 if(G.mode=='m'&&G.pl){mStep(dt);if(!G)return}
 netStep(dt);
 // balón
 const b=B.p,pv=b.z,sub=3,h=dt/sub;
 if(G.ph=='fly'||G.ph=='res')for(let i=0;i<sub;i++){
  B.v.y-=9.8*h;B.v.x+=B.cx*h;b.addScaledVector(B.v,h);
  if(b.y<.11){b.y=.11;B.v.y*=-.6;const fr=CF.weather==1?.95:.88;B.v.x*=fr;B.v.z*=fr;B.cx=0;if(Math.abs(B.v.y)<.5)B.v.y=0}
  if(!G.done&&G.ph=='fly'){
   if(B.v.z>0&&Math.abs(b.z-K.z)<.55){
    const dv=K.dive,cr=I.c||K.cr>0;let cy=.95+jy,rx=.65,ry=1;if(cr){cy=.5;ry=.55}if(dv){cy=1.05+(K.dy||0)*.6*Math.min(1,K.dt/.3);rx=1.25;ry=.95}if(K.out>0){rx+=.3;ry+=.2}
    const dx=(b.x-(K.x+dv*.45))/rx,dy=(b.y-cy)/ry,d=Math.hypot(dx,dy);if(d<1)save(d,B.v.length(),dv)}
   if(!G.done&&pv<0&&b.z>=0){Math.abs(b.x)<3.6&&b.y<2.44?res('goal'):res('miss')}
   if(!G.done&&b.z>8)res('miss')}
  if(G.net)for(const nt of NETS)netBall(nt,b,h);
  if(!G.done&&G.ph=='fly'){const r=.17;
   for(const px of[-3.66,3.66]){const dx=b.x-px,d=Math.hypot(dx,b.z);if(d<r&&b.y<2.5){const nx=dx/d,nz=b.z/d,vn=B.v.x*nx+B.v.z*nz;if(vn<0){B.v.x-=1.7*vn*nx;B.v.z-=1.7*vn*nz;b.x=px+nx*r;b.z=nz*r;G.pst=1;G.pbn='¡POSTE!';beep(900,.08)}}}
   {const dy=b.y-2.44,d=Math.hypot(dy,b.z);if(d<r&&Math.abs(b.x)<3.7){const ny=dy/d,nz=b.z/d,vn=B.v.y*ny+B.v.z*nz;if(vn<0){B.v.y-=1.7*vn*ny;B.v.z-=1.7*vn*nz;b.y=2.44+ny*r;b.z=nz*r;G.pst=1;G.pbn='¡TRAVESAÑO!';beep(900,.08)}}}
   if(G.pst&&b.z<-1.5)res('miss',G.pbn)}
  if(G.ph=='fly'&&G.done)G.ph='res';
 }
 ball.position.copy(b);ball.rotation.x-=B.v.z*dt*3;
 if(G.ph=='fly')G.t=0;
}
function next(){
 G.cur='';
 if(G.mode=='s'){if(G.goals>=5)return overS();G.n++;if(G.n%5==0){G.round++;G.spd=GAME.diffs[G.d].s*(1+.04*(G.round-1));ban('Ronda '+G.round,'',' #ffd23f')}ph('ready');G.wait=1.2;hud();return}
 if(G.so){ // patea tu equipo
  if(G.sh.pen){const my=GAME.teams[CF.myT];if(Math.random()<.7+(my.s-.8)*.2)G.so.m++;G.so.i++;
   if(G.so.i>=5&&G.so.m!=G.so.o)return endM(1)}
  ph('ready');G.wait=1.4;hud();return}
 if(G.last=='goal')kickoff(0);else resume();hud()}
function startG(mode,d){
 amb();hideM();build(mode=='m');mkKeeper();resetK();shooter.visible=false;ball.position.set(0,.11,-11);B.v.set(0,0,0);B.p.set(0,.11,-11);
 if(mode=='s')G={mode,d,round:1,n:0,saves:0,goals:0,streak:0,spd:GAME.diffs[d].s,ph:'ready',t:0,wait:2};
 else{const my=GAME.teams[CF.myT],op=GAME.teams[CF.opT],ev=[];const n=Math.round(R(9,13));
  for(let i=0;i<n;i++)ev.push({m:R(3,87),k:Math.random()<.12?'pen':'opp'});
  for(let i=0;i<Math.round(R(5,8));i++)ev.push({m:R(3,87),k:'mine',p:cl(.32+(my.s-op.s)*1.5,.1,.7)});
  ev.sort((a,b)=>a.m-b.m);G={mode,round:3,saves:0,goals:0,streak:0,shots:0,min:0,sc:[0,0],ev:[],car:-1,team:0,pass:null,pt:1,half:0,last:'',spd:(.75+op.s*.35),ph:'play',t:0,wait:2.5,so:null}}
 $('#hud').style.display='block';$('#ctl').style.display='flex';if(mode=='m'){mkMatch();kickoff(Math.random()<.5?0:1)}hud()}
function endM(done){
 if(!done&&G.sc[0]==G.sc[1]&&!G.so){G.so={m:0,o:0,i:0};G.pl.forEach(p=>p.m.position.set(R(-10,10),0,-52.5+R(-7,7)));ban('¡PENALES!','','#ffd23f');ph('ready');G.wait=2;G.ev=[];return}
 const my=GAME.teams[CF.myT],op=GAME.teams[CF.opT];
 const a=G.so?G.so.m:G.sc[0],b=G.so?G.so.o:G.sc[1],sa=G.sc[0],sb=G.sc[1],win=G.so?a>b:sa>sb,draw=!G.so&&sa==sb;
 ST.matches++;if(sb==0)ST.cs++;sv('gs_st',ST);
 menu(`<h2>${draw?'EMPATE':win?'¡VICTORIA!':'DERROTA'}</h2><div class=row><span>${my.n}</span><b>${sa}</b></div><div class=row><span>${op.n}</span><b>${sb}</b></div>${G.so?`<div class=row><span>Penales</span><b>${a} - ${b}</b></div>`:''}
 <div class=row><span>Disparos recibidos</span><b>${G.shots}</b></div><div class=row><span>Atajadas</span><b>${G.saves}</b></div><div class=row><span>Goles recibidos</span><b>${G.goals}</b></div><div class=row><span>% atajadas</span><b>${pc(G.saves,G.saves+G.goals)}%</b></div><div class=row><span>Portería a cero</span><b>${sb==0?'Sí':'No'}</b></div>
 <button class=bt data-a=main>Menú principal</button>`);G=null}
function overS(){const g=G;menu(`<h2>FIN DEL JUEGO</h2><div class=row><span>Ronda alcanzada</span><b>${g.round}</b></div><div class=row><span>Atajadas</span><b>${g.saves}</b></div><div class=row><span>Goles recibidos</span><b>${g.goals}</b></div><div class=row><span>Récord de racha</span><b>${ST.best}</b></div><button class="bt a" data-a=sim>Jugar de nuevo</button><button class=bt data-a=main>Menú principal</button>`);G=null}
const pc=(a,b)=>b?Math.round(a/b*100):0;
let tl=0;
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.033,(t-tl)/1000||0);tl=t;
 if(G&&KG&&!PZ)step(dt);
 // cámara dinámica
 const fp=G&&KG&&CF.fp,fl=G&&((G.ph=='fly'&&(CF.cam||fp))||(G.mode=='m'&&G.ph=='play'));
 const tx=fl?(fp?B.p.x:B.p.x*.5):K.x*.3,ty=fl?(fp?B.p.y:Math.max(.9,B.p.y*.7+.4)):(fp?1.3:1.1),tz=fl?(fp?B.p.z:B.p.z*.5-3):-9,lf=fp?.25:.08;
 lk.x+=(tx-lk.x)*lf;lk.y+=(ty-lk.y)*lf;lk.z+=(tz-lk.z)*lf;
 hid.forEach(o=>o.visible=!fp);
 {const zz=fp?1/CA.z:1;if(cam.zoom!=zz){cam.zoom=zz;cam.updateProjectionMatrix()}}
 const Y=new THREE.Vector3(0,1,0),man=Math.abs(CA.yaw)+Math.abs(CA.pitch);
 if(fp){KG.updateMatrixWorld();cam.position.copy(KG.localToWorld(new THREE.Vector3(0,1.7,.45)));const v=lk.clone().sub(cam.position);v.applyAxisAngle(Y,CA.yaw);v.applyAxisAngle(new THREE.Vector3().crossVectors(v,Y).normalize(),CA.pitch);cam.lookAt(cam.position.clone().add(v))}
 else{const pv=new THREE.Vector3(K.x,1.2,K.z),o=new THREE.Vector3(-K.x*.65,1,4.2-K.z).multiplyScalar(CA.z);o.applyAxisAngle(Y,-CA.yaw);o.applyAxisAngle(new THREE.Vector3().crossVectors(o,Y).normalize(),CA.pitch);cam.position.copy(pv).add(o);cam.position.y=Math.max(.4,cam.position.y);cam.lookAt(lk.clone().lerp(pv,Math.min(1,man*1.2)))}
 {const mm=0;let tp=cam.position.clone(),tq=cam.quaternion.clone();
 if(mm&&(G.ph=='play'||G.ph=='mshot')){cam.position.set(-36*CA.z,24*CA.z,B.p.z-4+20*CA.z);cam.lookAt(0,0,B.p.z-4);tp=cam.position.clone();tq=cam.quaternion.clone()}
 if(mm){cp.lerp(tp,.05);cq.slerp(tq,.05);cam.position.copy(cp);cam.quaternion.copy(cq)}else{cp.copy(tp);cq.copy(tq)}}
 const tm=t/1000;if(crowd){fr=(fr+1)%3;for(let i=fr;i<cm.length;i+=3){const c=cm[i];od.position.set(c[0],c[1]+Math.max(0,Math.sin(tm*4+c[3]))*.18,c[2]);od.rotation.y=c[4]||0;od.updateMatrix();crowd.setMatrixAt(i,od.matrix)}crowd.instanceMatrix.needsUpdate=true}
 if(rain){const a=rain.geometry.attributes.position;for(let i=0;i<700;i++){let y=a.getY(i)-18*dt;if(y<0)y=15;a.setY(i,y)}a.needsUpdate=true}
 kS.position.x=K.x;kS.position.z=K.z;kS.scale.x=1+Math.abs(K.dive)*.8;bS.position.set(B.p.x,.03,B.p.z);bS.scale.setScalar(Math.max(.3,1-Math.min(B.p.y,4)*.2));
 if(SKY){SKY.position.copy(cam.position);SKY.rotation.y+=dt*.004}
 rd.render(sc,cam)}
/* ===== MENÚS ===== */
const M=$('#m'),hideM=()=>M.style.display='none';
function menu(h){M.innerHTML='<div class=p>'+h+'</div>';M.style.display='flex';$('#hud').style.display='none';$('#ctl').style.display='none';$('#b').style.display='none'}
const opt=(a,s,f)=>a.map((x,i)=>`<option value=${i} ${i==s?'selected':''}>${f?f(x):x[0]}</option>`).join('');
const sel=(k,a,f)=>`<select data-c=${k}>${opt(a,CF[k],f)}</select>`;
const A={
 main(){G=null;PZ=0;shooter.visible=false;menu(`<h1>GOALKEEPER<br>SIMULATOR</h1><div class=sub>Tú eres el arquero</div><button class="bt a" data-a=sim>1. Modo simulador</button><button class=bt data-a=match>2. Modo partidos</button><button class=bt data-a=cust>3. Personalización</button><button class=bt data-a=stats>4. Estadísticas</button><button class=bt data-a=sett>5. Ajustes</button>`)},
 sim(){menu(`<h2>Dificultad</h2>`+GAME.diffs.map((d,i)=>`<button class=bt data-a=go data-v=${i}>${d.n}</button>`).join('')+`<button class=bt data-a=main>Volver</button>`)},
 go(v){startG('s',+v)},
 pause(){if(!G||PZ)return;PZ=1;menu(`<h2>Pausa</h2><button class="bt a" data-a=resume>Continuar</button><button class=bt data-a=main>Salir al menú</button>`)},
 resume(){PZ=0;hideM();$('#hud').style.display='block';$('#ctl').style.display='flex'},
 match(){menu(`<h2>Modo partidos</h2><label>Tu equipo</label>${sel('myT',GAME.teams,t=>t.n)}<label>Rival</label>${sel('opT',GAME.teams,t=>t.n)}<label>Estadio</label>${sel('stad',GAME.stadiums,t=>t.n)}<label>Clima</label>${sel('weather',GAME.weather,x=>x)}<button class="bt a" data-a=gm>Jugar partido</button><button class=bt data-a=main>Volver</button>`)},
 gm(){if(CF.myT==CF.opT)CF.opT=(CF.myT+1)%GAME.teams.length;startG('m')},
 cust(){menu(`<h2>Personalización</h2><label>Nombre</label><input data-c=name maxlength=12 value="${CF.name}"><label>Número</label><input data-c=num type=number min=1 max=99 value=${CF.num}><label>Uniforme</label>${sel('kit',GAME.kits)}<label>Guantes</label>${sel('glove',GAME.gloves)}<label>Botas</label>${sel('boot',GAME.boots)}<label>Apariencia (piel)</label>${sel('skin',GAME.skins)}<button class="bt a" data-a=main>Guardar</button>`)},
 stats(){menu(`<h2>Estadísticas</h2>${[['Atajadas totales',ST.saves],['Goles recibidos',ST.goals],['Penales atajados',ST.pk+' / '+ST.pkf],['% de atajadas',pc(ST.saves,ST.saves+ST.goals)+'%'],['Mejor racha',ST.best],['Partidos jugados',ST.matches],['Porterías a cero',ST.cs]].map(r=>`<div class=row><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}<button class=bt data-a=main>Volver</button>`)},
 sett(){menu(`<h2>Ajustes</h2><label>Sonido</label>${sel('sound',[['No'],['Sí']])}<label>Cámara dinámica</label>${sel('cam',[['No'],['Sí']])}<label>Vista</label>${sel('fp',[['Tercera persona'],['Primera persona']])}<label>Clima</label>${sel('weather',GAME.weather,x=>x)}<label>Estadio</label>${sel('stad',GAME.stadiums,t=>t.n)}<button class="bt a" data-a=main>Volver</button>`)}
};
addEventListener('click',e=>{const a=e.target.closest('[data-a]');if(a){if(a.dataset.a=='sett'||a.dataset.a=='main')build();A[a.dataset.a](a.dataset.v);if(a.dataset.a=='main')mkKeeper()}});
addEventListener('input',e=>{const t=e.target,k=t.dataset.c;if(!k)return;CF[k]=t.type=='text'?t.value.slice(0,12):+t.value;if(k=='num')CF.num=cl(CF.num|0,0,99);sv('gs_cf',CF)});
$('#ps').onclick=()=>A.pause();addEventListener('keydown',e=>{if(e.key=='p'||e.key=='Escape')PZ?A.resume():A.pause()});
$('#x').onclick=()=>{A.main()};$('#v').onclick=()=>{CF.fp=CF.fp?0:1;sv('gs_cf',CF)};
/* ===== CONTROLES ===== */
const J={x:0,y:0},jo=$('#joy'),jk=jo.firstElementChild;let jid=null;
function jm(e){const r=jo.getBoundingClientRect(),dx=e.clientX-(r.left+60),dy=e.clientY-(r.top+60),d=Math.hypot(dx,dy),a=d?Math.min(d,45)/d:0,ox=dx*a,oy=dy*a;jk.style.transform=`translate(${ox}px,${oy}px)`;J.x=Math.abs(ox)<5?0:ox/45;J.y=Math.abs(oy)<5?0:-oy/45}
jo.addEventListener('pointerdown',e=>{e.preventDefault();jid=e.pointerId;jo.setPointerCapture(e.pointerId);jm(e)});
jo.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
const je=e=>{if(e.pointerId===jid){jid=null;J.x=J.y=0;jk.style.transform=''}};
jo.addEventListener('pointerup',je);jo.addEventListener('pointercancel',je);
const HELD={ml:1,mr:1,c:1};
function press(k,v){if(HELD[k])I[k]=v;else if(v)actK(k)}
document.querySelectorAll('#ctl b').forEach(b=>{const k=b.dataset.k;b.addEventListener('pointerdown',e=>{e.preventDefault();press(k,true)});['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>press(k,false)))});
const KM={ArrowLeft:'ml',a:'ml',ArrowRight:'mr',d:'mr',q:'dl',e:'dr',w:'j',ArrowUp:'j',' ':'j',s:'c',ArrowDown:'c',f:'ca',g:'p',x:'o'};
addEventListener('keydown',e=>{const k=KM[e.key];if(k&&!e.repeat)press(k,true)});addEventListener('keyup',e=>{const k=KM[e.key];if(k)press(k,false)});
const CA={yaw:0,pitch:0,z:1},ZT={};let ZD=1,ZZ=1;let dr=null,lt=0;const cv=$('#c');
let ji=null,ci=null,jc=[0,0];
function jdef(){jc=[84,innerHeight-96];jo.style.left=jc[0]+'px';jo.style.top=jc[1]+'px';jo.style.opacity=.5;jk.style.transform=''}
function jmv(e){const dx=e.clientX-jc[0],dy=e.clientY-jc[1],d=Math.hypot(dx,dy),a=d?Math.min(d,45)/d:0,ox=dx*a,oy=dy*a;jk.style.transform=`translate(${ox}px,${oy}px)`;J.x=Math.abs(ox)<6?0:ox/45;J.y=Math.abs(oy)<6?0:-oy/45}
cv.addEventListener('pointerdown',e=>{if(e.clientX<innerWidth*.5){if(ji!==null)return;ji=e.pointerId;jc=[e.clientX,e.clientY];jo.style.left=jc[0]+'px';jo.style.top=jc[1]+'px';jo.style.opacity=1;cv.setPointerCapture(e.pointerId);jmv(e)}else{cv.setPointerCapture(e.pointerId);ZT[e.pointerId]=[e.clientX,e.clientY];const k=Object.keys(ZT);if(k.length==2){ZD=Math.hypot(ZT[k[0]][0]-ZT[k[1]][0],ZT[k[0]][1]-ZT[k[1]][1])||1;ZZ=CA.z}}});
cv.addEventListener('pointermove',e=>{if(e.pointerId===ji)jmv(e);else if(ZT[e.pointerId]){ZT[e.pointerId]=[e.clientX,e.clientY];const k=Object.keys(ZT);if(k.length==2){const d=Math.hypot(ZT[k[0]][0]-ZT[k[1]][0],ZT[k[0]][1]-ZT[k[1]][1]);CA.z=cl(ZZ*ZD/Math.max(d,1),.35,1.6)}}});
['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,e=>{if(e.pointerId===ji){ji=null;J.x=J.y=0;jdef()}delete ZT[e.pointerId];}));
jdef();addEventListener('resize',jdef);
cv.addEventListener('wheel',e=>{CA.z=cl(CA.z*(1+e.deltaY*.001),.35,1.6)});
$('#zi').addEventListener('pointerdown',e=>{e.preventDefault();CA.z=cl(CA.z*.85,.35,1.6)});$('#zo').addEventListener('pointerdown',e=>{e.preventDefault();CA.z=cl(CA.z*1.18,.35,1.6)});
$('#jb').addEventListener('pointerdown',e=>{e.preventDefault();K.ca=.5;if(Math.abs(J.x)>.3)actK(J.x<0?'dl':'dr');else actK('j')});
build();mkKeeper();A.main();requestAnimationFrame(loop);
