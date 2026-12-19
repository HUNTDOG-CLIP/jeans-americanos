// Jean 3D hecho por código: cada mitad es un tubo (pierna) que arriba se abre en media cadera.
// u da la vuelta a la pierna (0 entrepierna, .25 frente, .5 costado, .75 atrás); y va del ruedo (0) a la cintura (2.12).
import * as THREE from 'three';
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,gs=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
const perfil=k=>y=>{
 if(y<=k[0][0])return k[0][1];const n=k.length-1;if(y>=k[n][0])return k[n][1];
 let i=0;while(y>k[i+1][0])i++;
 const p=j=>k[Math.min(n,Math.max(0,j))],m=j=>{const a=p(j-1),b=p(j+1);return(b[1]-a[1])/(b[0]-a[0])},h=k[i+1][0]-k[i][0],t=(y-k[i][0])/h,t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*k[i][1]+(t3-2*t2+t)*h*m(i)+(3*t2-2*t3)*k[i+1][1]+(t3-t2)*h*m(i+1)};
// Medidas de un jean recto W34 L32 (1 unidad = 50 cm): cintura 86, cadera 98, muslo 60, rodilla 46, ruedo 41 cm de contorno.
const ancho=perfil([[1.4,.358],[1.55,.366],[1.7,.367],[1.85,.35],[2,.326],[2.14,.316]]),
 frente=perfil([[1.4,.195],[1.6,.212],[1.8,.214],[2,.2],[2.14,.195]]),
 atras=perfil([[1.4,.205],[1.55,.25],[1.72,.28],[1.9,.256],[2.14,.216]]),
 prx=perfil([[0,.127],[.45,.13],[.9,.14],[1.2,.16],[1.45,.18],[1.7,.183]]),
 pcx=perfil([[0,.27],[.45,.244],[.9,.218],[1.2,.2],[1.45,.184],[1.7,.183]]), // igual que el eje c de mover()
 prz=perfil([[0,.134],[.45,.141],[.9,.152],[1.2,.176],[1.45,.203],[1.7,.22]]),
 pcz=perfil([[0,-.034],[.45,-.03],[.9,-.004],[1.2,.002],[1.5,-.008],[1.7,0]]); // la pierna cae apenas hacia atrás desde la rodilla
const azar=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function ruido(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-X),b=f(y-Y),c=f(z-Z);
 const l=(k)=>mix(mix(azar(X,Y,Z+k),azar(X+1,Y,Z+k),a),mix(azar(X,Y+1,Z+k),azar(X+1,Y+1,Z+k),a),b);return mix(l(0),l(1),c)*2-1}
const pliegue=v=>1-2*Math.sqrt(v*v+.005);
function arruga(u,y,[x,,z],s){const q=s*7.3,n=ruido(x*3+q,y*3,z*3),
  abanico=(d,k)=>{const r=Math.hypot(d*1.2,y-1.53),a=Math.atan2(y-1.53,d*1.2);return Math.sin(a*k+q+n*2.4)*gs(r,.25,.12)*ss(.01,.08,d)*(1-ss(.32,.46,d))};
 const corva=ss(.5,.66,u)*(1-ss(.86,.98,u));
 return ruido(x*2.6+q,y*2,z*2.6)*.012
  +(abanico(u,9)*.0055+abanico(u,21)*.0027)*(1-ss(1.72,1.86,y))
  +(abanico(1-u,8)*.006+abanico(1-u,19)*.0025)*(1-ss(1.5,1.62,y))
  +pliegue(ruido(x*2.4+q,y*7+x*6,z*2.4))*.009*gs(y,.93,.24)*(1-corva)
  +pliegue(ruido(x*3.4+q,y*17-x*9,z*3.4))*.0032*gs(y,.95,.2)
  +pliegue(ruido(x*2+q,y*12-x*5,z*2))*.0105*gs(y,.95,.17)*corva
  +pliegue(ruido(x*2.6+q,y*9+x*4-z*4,z*2.6))*.013*gs(y,.2,.17)
  +pliegue(ruido(x*4+q,y*21-x*6,z*4))*.0038*gs(y,.17,.14)
  +ruido(x*9+q,y*12,z*9)*.002*(1-ss(1.95,2.02,y))}
const UF=.14;
function base(u,y,s){
 const t=ss(1.47,1.67,y),a=u*Math.PI*2;
 let x=pcx(y)-prx(y)*Math.cos(a),z=pcz(y)+prz(y)*Math.sin(a)*(Math.sin(a)<0?1.05:1);
 if(s<0){x+=.016*gs(y,.95,.3);z+=.036*gs(y,.98,.36)-.016*(1-ss(0,.6,y))}
 if(t>0){const w=ancho(y),f=frente(y),b=atras(y),surco=.085*gs(y,1.68,.15);let X=0,Z;
  if(u<UF)Z=f*u/UF;else if(u>1-UF)Z=-b*(1-surco)*(1-u)/UF;
  else{const k=(u-UF)/(1-2*UF)*Math.PI;X=w*Math.sin(k)**.94;Z=Math.cos(k);Z*=Z>0?f:b*(1-surco*gs(k,Math.PI,.5))}
  x=mix(x,X,t);z=mix(z,Z,t)}
 return[x,y-.055*Math.max(0,z)/.2*ss(1.6,2.1,y),z]}
export function punto(u,y,s,off=0){
 const t=ss(1.47,1.67,y),lim=t>.5&&u>=UF&&u<=1-UF,c=v=>lim?Math.min(1-UF,Math.max(UF,v)):v,e=.006;
 const n0=(p,q)=>{const A=base(c(p+e),q,s),B=base(c(p-e),q,s),C=base(p,q+e,s),D=base(p,q-e,s);
  const U=[A[0]-B[0],A[1]-B[1],A[2]-B[2]],Y=[C[0]-D[0],C[1]-D[1],C[2]-D[2]];
  const n=[U[1]*Y[2]-U[2]*Y[1],U[2]*Y[0]-U[0]*Y[2],U[0]*Y[1]-U[1]*Y[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)};
 const p=base(u,y,s),n=n0(u,y),w=arruga(u,y,p,s),d=w+off;
 return{p:[(p[0]+n[0]*d)*s,p[1]+n[1]*d,p[2]+n[2]*d],n:[n[0]*s,n[1],n[2]],w}}
const frunce=v=>Math.sin(v*140+Math.sin(v*37)*1.6);
const desgaste=(u,y,w)=>[
 Math.max(0,Math.min(1,.2+.4*gs(u,.26,.11)*ss(.1,1.1,y)*(1-ss(1.4,1.85,y))+.3*gs(u,.72,.12)*ss(1.3,1.6,y)*(1-ss(1.8,2,y))+.16*gs(u,.72,.14)*gs(y,.95,.3)+w*17
  +.16*frunce(y)*gs(u,.487,.022)*ss(0,.1,y)+.13*frunce(y+3)*(gs(u,0,.02)+gs(u,1,.02))+(.16+.2*frunce(u*1.1))*gs(y,.03,.028))),
 Math.min(1,Math.max(.3,(1-.45*(gs(u,0,.1)+gs(u,1,.1))*ss(.3,1.45,y)*(1-ss(1.65,1.8,y)))*(1-.22*gs(y,2.005,.018))*(1+w*14)))];
class Malla{constructor(){this.p=[];this.n=[];this.t=[];this.d=[];this.i=[]}
 rejilla(nu,nv,f,inv,omitir){const o=this.p.length/3,P=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(f(i/nu,j/nv).p);
  const g=(i,j)=>P[Math.min(nv,Math.max(0,j))*(nu+1)+Math.min(nu,Math.max(0,i))];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv),A=g(i+1,j),B=g(i-1,j),C=g(i,j+1),D=g(i,j-1),k=inv?-1:1;
   const U=[A[0]-B[0],A[1]-B[1],A[2]-B[2]],Y=[C[0]-D[0],C[1]-D[1],C[2]-D[2]];
   let n=[(U[1]*Y[2]-U[2]*Y[1])*k,(U[2]*Y[0]-U[0]*Y[2])*k,(U[0]*Y[1]-U[1]*Y[0])*k];const l=Math.hypot(...n)||1;n=n.map(v=>v/l);
   if(q.fijo&&(i==0||i==nu))n=q.fijo(n);
   this.p.push(...P[j*(nu+1)+i]);this.n.push(...n);this.t.push(...q.uv);this.d.push(...q.d)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){if(omitir&&omitir(i/nu,j/nv))continue;const a=o+j*(nu+1)+i,b=a+1,d=a+nu+1,c=d+1;inv?this.i.push(a,d,b,b,d,c):this.i.push(a,b,d,b,c,d)}}
 panel(s,uv,nu,nv,off,borde,uvt,sinFin){this.rejilla(nu,nv,(a,b)=>{const[u,y]=uv(a,b),e=Math.min(a*nu,sinFin?99:(1-a)*nu,b*nv,(1-b)*nv),r=punto(u,y,s,e<.5?-.006:off*ss(0,borde+.001,e)),d=desgaste(u,y,r.w);d[0]=Math.min(1,d[0]+.1);return{p:r.p,uv:uvt?uvt(a,b):[u*5.5,y*5],d}},s<0)}
 geo(){const g=new THREE.BufferGeometry(),A=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',A(this.p,3));g.setAttribute('normal',A(this.n,3));g.setAttribute('uv',A(this.t,2));g.setAttribute('desg',A(this.d,2));g.setIndex(this.i);return g}}
export function geometrias(chico){
 const tela=new Malla,hilo=new Malla,cuero=new Malla,metal=new Malla,nu=chico?60:130,nv=chico?165:330;
 // costuras: puntadas sueltas a lo largo de una curva (u,y)
 const coser=(s,f,off=.0004,paso=.0185)=>{let N=240,prev=null,ac=0,sig=0;
  for(let i=0;i<=N;i++){const[u,y]=f(i/N),q=punto(u,y,s,off);
   if(prev){const v=q.p.map((x,k)=>x-prev.p[k]),l=Math.hypot(...v);
    while(l>0&&sig<=ac+l){const t=(sig-ac)/l,c=prev.p.map((x,k)=>x+v[k]*t),T=v.map(x=>x/l),n=q.n,b=[T[1]*n[2]-T[2]*n[1],T[2]*n[0]-T[0]*n[2],T[0]*n[1]-T[1]*n[0]],o=hilo.p.length/3,L=.0068,W=.0021,H=.0022;
     // puntada: lomito de 3 filas
     for(const e of[-1,0,1])for(const r of[-1,0,1]){const h=r==0?H*(e==0?1:.45):0;hilo.p.push(...c.map((x,k)=>x+T[k]*L*e+b[k]*W*r+n[k]*h));const m=n.map((x,k)=>x+b[k]*r*.9+T[k]*e*.5),z=Math.hypot(...m);hilo.n.push(...m.map(x=>x/z));hilo.t.push(0,0);hilo.d.push(0,1)}
     for(let a=0;a<2;a++)for(let g=0;g<2;g++){const A=o+a*3+g;hilo.i.push(A,A+1,A+3,A+1,A+4,A+3,A,A+3,A+1,A+1,A+3,A+4)}
     sig+=paso}
    ac+=l}
   prev=q}};
 const remache=(s,u,y,r=.011,off=.008)=>{const q=punto(u,y,s,off),g=new THREE.SphereGeometry(r,14,8,0,6.3,0,1.6);g.scale(1,.55,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...q.n)));g.translate(...q.p);
  const o=metal.p.length/3;metal.p.push(...g.attributes.position.array);metal.n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++){metal.t.push(0,0);metal.d.push(0,1)}metal.i.push(...[...g.index.array].map(i=>i+o))};
 for(const s of[1,-1]){
  tela.rejilla(nu,nv,(a,b)=>{const y=b*2.1,r=punto(a,y,s);return{p:r.p,uv:[a*5.5,y*5],d:desgaste(a,y,r.w)}},s<0,(a,b)=>(a<UF-.001||a>=1-UF-.001)&&b*2.1>1.65);
  tela.panel(s,(a,b)=>[mix(UF,1-UF,a),mix(2.015,2.11,b)],chico?40:80,8,.014,1.6,null,true); // cintura
  tela.panel(s,(a,b)=>[mix(.478,.5,a),mix(.02,2.015,b)],6,chico?90:170,.006,1.5); // costado
  // bolsillo de atrás
  const bols=(a,b)=>{const u=mix(.606,.79,a),pico=1-Math.abs(a-.5)*2;return[mix(.698,u,mix(.88,1,b)),mix(1.555-.04*pico,1.83+.012*(a-.5),b)]};
  tela.panel(s,bols,chico?16:28,chico?18:30,.012,1.4);
  const lado=(t,m)=>{const k=m,per=[[k,1-k*.7],[k,k],[.5,k],[1-k,k],[1-k,1-k*.7]],q=t*4,i=Math.min(3,Math.floor(q)),f=q-i;return bols(mix(per[i][0],per[i+1][0],f),mix(per[i][1],per[i+1][1],f))};
  coser(s,t=>lado(t,.05),.0115);coser(s,t=>lado(t,.115),.0115);
  coser(s,t=>bols(mix(.05,.95,t),.95),.0115);coser(s,t=>bols(mix(.05,.95,t),.87),.0115);
  coser(s,t=>bols(mix(.14,.86,t),.52+.1*Math.sin(t*Math.PI)),.0115);
  remache(s,...bols(.06,.95),.009,.014);remache(s,...bols(.94,.95),.009,.014);
  // boca del bolsillo delantero
  const boca=(t,m)=>{const k=t*Math.PI/2;return[mix(.29+m,.478,1-Math.cos(k)),2.015-(.215+m*1.1)*Math.sin(k)]};
  coser(s,t=>boca(t,0));coser(s,t=>boca(t,-.014));
  tela.panel(s,(a,b)=>{const q=boca(a,0);return[q[0]+.006+b*.012,q[1]+.012*b+.002]},30,3,-.003,1);
  remache(s,.298,1.985);remache(s,.462,1.805);
  // canesú, costados, entrepierna, tiro, cintura y ruedo
  for(const m of[0,.022]){coser(s,t=>[mix(1-UF,.505,t),mix(1.86,1.945,t)+m]);coser(s,t=>[.462+m*.02,mix(.06,2,t)])}
  coser(s,t=>[.474,mix(.06,2,t)]);coser(s,t=>[.985,mix(.06,1.43,t)]);
  coser(s,t=>[1-UF-.008,mix(1.62,2,t)]);coser(s,t=>[1-UF-.02,mix(1.62,2,t)]);
  coser(s,t=>[t,.055]);coser(s,t=>[mix(UF,1-UF,t),2.097],.013);coser(s,t=>[mix(UF,1-UF,t),2.028],.013);
  // pasacintos
  for(const u of[.25,.47,.66]){tela.panel(s,(a,b)=>[u+(a-.5)*.026,mix(1.995,2.122,b)],6,12,.024,2);for(const m of[-.006,.006])coser(s,t=>[u+m,mix(2.012,2.108,t)],.0225,.0185)}
 }
 tela.panel(1,(a,b)=>[UF+a*.014,mix(1.995,2.122,b)],5,12,.0,1);
 // bragueta (un solo lado)
 tela.panel(1,(a,b)=>[UF+a*mix(.004,.062,Math.min(1,b*4)**.5),mix(1.66,2.015,b)],10,26,.004,1.3);
 const brag=(t,m)=>t<.72?[UF+.07-m,mix(2.015,1.76,t/.72)]:[UF+(.07-m)*Math.cos((t-.72)/.28*Math.PI/2),1.76-(.085-m)*Math.sin((t-.72)/.28*Math.PI/2)];
 coser(1,t=>brag(t,0),.005);coser(1,t=>brag(t,.012),.005);
 coser(1,t=>[UF+.003,mix(1.63,2.01,t)],.009);
 remache(1,UF+.012,2.063,.027,.016);remache(1,UF+.012,2.063,.013,.027);
 // etiqueta de cuero, atrás a la derecha
 cuero.panel(-1,(a,b)=>[mix(.705,.812,a),mix(2,2.107,b)],22,14,.024,1.2,(a,b)=>[1-a,b]);
 const et=(t,m)=>{const q=[[m,m],[1-m,m],[1-m,1-m],[m,1-m],[m,m]],k=t*4,i=Math.min(3,Math.floor(k)),f=k-i;return[mix(.705,.812,mix(q[i][0],q[i+1][0],f)),mix(2,2.107,mix(q[i][1],q[i+1][1],f))]};
 coser(-1,t=>et(t,.07),.026);
 return{tela:tela.geo(),hilo:hilo.geo(),cuero:cuero.geo(),metal:metal.geo()}}
function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
export function texturas(aniso){
 // verde: sarga; azul: jaspeado del hilo (manchitas alargadas en vertical)
 const N=512,al=n=>Float32Array.from({length:n},Math.random),gr=al(N*N),fin=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=0;for(let k=0;k<9;k++)a+=gr[((y+k)%N)*N+x];let b=0;for(let k=0;k<4;k++)b+=gr[((y+k*3)%N)*N+(x>>1)];fin[y*N+x]=(a/9-.5)*1.5+(b/4-.5)*.8+(gr[y*N+x]-.5)*.35}
 const tw=lienzo(N,N,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<N*N;i++){const x=i%N,y=i/N|0,v=Math.sin((x+y)/16*Math.PI*2)*.5+.5;d.data[i*4]=d.data[i*4+1]=80+v*100+(gr[i]-.5)*60;d.data[i*4+2]=Math.max(0,Math.min(255,128+fin[i]*255));d.data[i*4+3]=255}g.putImageData(d,0,0)});
 const sarga=new THREE.CanvasTexture(tw);sarga.wrapS=sarga.wrapT=THREE.RepeatWrapping;sarga.anisotropy=aniso;sarga.repeat.set(1.5,1.5);
 const et=new THREE.CanvasTexture(lienzo(640,420,(g,w,h)=>{g.fillStyle='#b9793f';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?'70,35,10':'235,180,120'},${Math.random()*.13})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*5,1+Math.random()*3)}
  g.fillStyle='#3a1d0b';g.textAlign='center';g.font='800 150px Gabarito,sans-serif';g.fillText('W34 L32',w/2,264,w*.74);g.font='600 46px Gabarito,sans-serif';g.fillText('TALLA AMERICANA',w/2,342,w*.76);g.fillText('JEANS',w/2,112)}));
 et.colorSpace=THREE.SRGBColorSpace;et.anisotropy=aniso;
 const so=new THREE.CanvasTexture(lienzo(256,256,(g)=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.45,'rgba(0,0,0,.28)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,256,256)}));
 return{sarga,et,so}}
// cortes (holgado, bota) y balanceo de la tela, en la tarjeta gráfica
const VERT=`uniform vec4 uS;uniform vec2 uC,uM;
vec3 mover(vec3 p){float s=p.x<0.?-1.:1.,m=1.-smoothstep(1.42,1.64,p.y),c=s*(.183+.058*max(0.,1.5-p.y)),baja=1.-smoothstep(.5,1.35,p.y);
float k=1.+uC.x*(.1+.12*baja)*m+uC.y*(-.05*m-.05*exp(-pow((p.y-.85)/.3,2.))+.34*(1.-smoothstep(-.1,.8,p.y)));
p.x=c+s*uC.x*.022*m+(p.x-c)*k;p.z*=k;float g=1.+(uC.x*.06-uC.y*.025)*(1.-m)*(1.-smoothstep(1.7,2.02,p.y));p.x*=g;p.z*=g;
p.x*=uM.x;p.z*=uM.x;if(p.y<1.4)p.y=1.4-(1.4-p.y)*uM.y;float h=clamp((2.1-p.y)/2.1,0.,1.),q=h*h;
p.x+=uS.x*q;p.z+=uS.y*q+sin(uS.z*1.5+s*1.1+p.y*2.)*.016*q;return p;}`;
export class Jean{
 constructor(G,T){
  this.u={uS:{value:new THREE.Vector4},uC:{value:new THREE.Vector2},uM:{value:new THREE.Vector2(1,1)},uDye:{value:new THREE.Color},uFade:{value:new THREE.Color}};
  const gancho=(m,tela)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+VERT+'\nattribute vec2 desg;varying vec2 vD;').replace('#include <begin_vertex>','vec3 transformed=mover(position);vD=desg;');
    if(tela)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uDye,uFade;varying vec2 vD;').replace('#include <map_fragment>','').replace('#include <color_fragment>',`float tw=texture2D(map,vMapUv).g+(texture2D(map,vMapUv*.43).b-.5)*.75;diffuseColor.rgb=mix(uDye,uFade,clamp(vD.x*.85+(tw-.51)*.5,0.,1.))*vD.y;if(!gl_FrontFacing)diffuseColor.rgb=uFade*.34*(.6+tw*.6);`)};
   m.customProgramCacheKey=()=>tela?'tela':'duro';return m};
  const M=THREE.MeshStandardMaterial;
  this.tela=gancho(new THREE.MeshPhysicalMaterial({map:T.sarga,bumpMap:T.sarga,bumpScale:.8,roughness:.88,side:THREE.DoubleSide,sheen:.25,sheenRoughness:.6}),true);
  this.hilo=gancho(new M({roughness:.6,side:THREE.DoubleSide}));
  this.cuero=gancho(new M({map:T.et,roughness:.62}));this.metal=gancho(new M({color:'#c07f46',metalness:.95,roughness:.3}));
  this.cuerpo=new THREE.Group;for(const k of['tela','hilo','cuero','metal']){const m=new THREE.Mesh(G[k],this[k]);m.position.y=-1.07;m.frustumCulled=false;this.cuerpo.add(m)}
  this.sombra=new THREE.Mesh(new THREE.PlaneGeometry(1.15,.45),new THREE.MeshBasicMaterial({map:T.so,transparent:true,depthWrite:false}));this.sombra.rotation.x=-1.25;this.sombra.position.y=-1.24;
  this.g=new THREE.Group;this.g.add(this.cuerpo,this.sombra);
  this.e={x:0,y:0,s:0,ry:0,rx:0,rz:0};this.v={x:0,y:0,s:0,ry:0,rx:0,rz:0};this.b=[0,0,0,0]}
 medidas(w,l){this.u.uM.value.set(w,l);this.sombra.position.y=.33-1.4*l-.17;this.sombra.scale.x=w}
 pintar(c){this.u.uDye.value.set(c.tinte);this.u.uFade.value.set(c.claro);this.hilo.color.set(c.hilo)}
 // resorte; el balanceo de las piernas sale de la velocidad
 paso(m,dt,t,k=62,a=12.5){const{e,v,b}=this;for(const q in e){v[q]+=((m[q]??0)-e[q])*k*dt-v[q]*a*dt;e[q]+=v[q]*dt}
  const ox=Math.max(-.28,Math.min(.28,-v.x*.09-v.ry*.018)),oz=Math.max(-.25,Math.min(.25,v.y*.06+Math.abs(v.ry)*.012));
  b[2]+=(ox-b[0])*90*dt-b[2]*7*dt;b[0]+=b[2]*dt;b[3]+=(oz-b[1])*90*dt-b[3]*7*dt;b[1]+=b[3]*dt;
  this.u.uS.value.set(b[0],b[1],t,0);this.g.position.set(e.x,e.y,0);this.g.scale.setScalar(Math.max(.0001,e.s));this.cuerpo.rotation.set(e.rx,e.ry,e.rz);this.g.visible=e.s>.004}
 saltar(m){Object.assign(this.e,m);for(const q in this.v)this.v[q]=0}}
