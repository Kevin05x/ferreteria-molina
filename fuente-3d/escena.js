import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const lerp=(a,b,t)=>a+(b-a)*t, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const suave=t=>t*t*(3-2*t), sale=t=>1-Math.pow(1-t,3);
const azar=(s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0)>>>0)/4294967296)(7);
const quieto=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* medidas de la casa, en metros */
const X=3, Z=2.2, HF=3.0, HB=2.4, HIL=.2, LAR=.46, ZT=-3.4, XT=4.2;
const alto=z=>lerp(HB,HF,(z+Z)/(2*Z));

/* cada etapa: estado al llegar y al terminar
   f cimientos, b muros, x muros transparentes, w agua, l cables y luz, c color, r techo, rain lluvia, night noche, e desarmada */
const base={f:1,b:1,w:1,l:0,c:1,r:1,rain:0,night:0,e:0,x:0,az:.62,el:.36,d:21,ty:1.35};
const E=(bg,a,b={})=>[{...base,bg,...a},{...base,bg,...a,...b}];
const ROSA="#FFC9D6";
const ETAPAS=[
  E("#F2552C",{},{az:.8}),
  E("#E9EDF1",{e:.8,az:1.05,d:27,ty:1.9},{e:1,az:1.5}),
  E("#35251E",{f:0,b:0,w:0,c:0,r:0,az:.75,el:.62,d:18,ty:.2},{f:1,az:.35,d:17}),
  E("#F6B21B",{b:0,w:0,c:0,r:0,az:.5,el:.42,d:20},{b:1,az:.95}),
  E("#1553C7",{w:0,c:0,r:0,x:1,az:.95,el:.4,d:18.5},{w:1,az:.35}),
  E("#080C20",{c:0,r:0,night:1,az:.2,el:.5,d:18,l:0},{l:1,az:.62,el:.5}),
  E(ROSA,{c:0,r:0,az:.55,el:.3,d:18.5},{c:1,az:.85}),
  E("#4C6275",{r:0,az:.85,el:.46,d:20,ty:1.7,night:.12},{r:1,rain:1,az:.4,el:.3}),
  E("#BDE8CB",{az:.4,el:.26,d:22},{az:.62})
];

/* ---------- piezas y texturas hechas en Blender ---------- */
async function cargar(){
  const D=window.MODELOS, bin=Uint8Array.from(atob(D.glb),c=>c.charCodeAt(0)), tx={};
  await Promise.all(Object.entries(D.tex).map(([n,u])=>new Promise(ok=>{const i=new Image();i.onerror=ok;
    i.onload=()=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;if(n.endsWith("_c"))t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;tx[n]=t;ok();};i.src=u;})));
  const g=await new GLTFLoader().parseAsync(bin.buffer,"");
  window.MODELOS=null; g.scene.updateMatrixWorld(true); return{tx,lib:g.scene};
}
/* proyecta la textura a escala real sobre geometría hecha aquí */
const uvMundo=(g,k=1)=>{if(g.index)g=g.toNonIndexed();const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i)),b=Math.abs(n.getY(i)),c=Math.abs(n.getZ(i));
    const[s,t]=b>=a&&b>=c?[p.getX(i),p.getZ(i)]:a>=c?[p.getZ(i),p.getY(i)]:[p.getX(i),p.getY(i)];u[i*2]=s*k;u[i*2+1]=t*k;}
  g.setAttribute("uv",new T.BufferAttribute(u,2));return g;};

export async function iniciar(lienzo){
  const {tx,lib}=await cargar(), movil=innerWidth<800;
  const ren=new T.WebGLRenderer({canvas:lienzo,antialias:true,powerPreference:"high-performance"});
  ren.setPixelRatio(Math.min(devicePixelRatio,movil?1.5:1.75));
  ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap;ren.localClippingEnabled=true;
  ren.toneMapping=T.NeutralToneMapping;ren.toneMappingExposure=1.02;
  const esc=new T.Scene();esc.background=new T.Color(ETAPAS[0][0].bg);
  esc.environment=new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;
  const cam=new T.PerspectiveCamera(28,1,.5,140);
  const hemi=new T.HemisphereLight("#dfeaff","#a98463",.7);esc.add(hemi);
  const sol=new T.DirectionalLight("#ffeccf",3.6);sol.position.set(7,11,8);sol.castShadow=true;
  sol.shadow.mapSize.set(movil?1024:2048,movil?1024:2048);sol.shadow.radius=4;sol.shadow.bias=-.0006;sol.shadow.normalBias=.03;
  Object.assign(sol.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:35});esc.add(sol);

  /* materiales */
  const reloj={value:0}, guard={};
  const AJ={madera:{roughness:.62},pasto:{roughness:1},tierra:{roughness:1,normalScale:new T.Vector2(1.3,1.3)},zinc:{roughness:.36,metalness:.7}};
  const tex=(n,color="#ffffff",o={})=>guard[n+color+Object.keys(o)]??=new T.MeshStandardMaterial({color,map:tx[n+"_c"]||null,normalMap:tx[n+"_n"]||null,normalScale:new T.Vector2(.8,.8),roughness:.88,...o});
  const liso=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.8,...o});
  const brisa=(m,amp)=>{m.onBeforeCompile=sh=>{sh.uniforms.uT=reloj;sh.vertexShader="uniform float uT;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 q=instanceMatrix[3].xz;
    #else
      vec2 q=vec2(0.);
    #endif
    float ola=sin(uT*1.6+q.x*1.7+q.y*1.1)+.5*sin(uT*3.1+q.y*3.);transformed.x+=ola*${amp};`);};return m;};
  const vidrio=new T.MeshPhysicalMaterial({color:"#8FB7C4",emissive:"#FFB53A",emissiveIntensity:0,roughness:.06,metalness:.1,envMapIntensity:1.6});
  const matFoco=new T.MeshStandardMaterial({color:"#FFF3D6",emissive:"#FFC766",emissiveIntensity:0,roughness:.3});
  const material=o=>{const n=o.name;if(guard["_"+n])return guard["_"+n];const[b,t]=n.split("_#");let m;
    if(b==="hoja")m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.75,envMapIntensity:.6});
    else if(b==="hierba")m=brisa(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85,envMapIntensity:.6}),"position.y*.14");
    else if(n==="vidrio")m=vidrio;else if(n==="bombilla")m=matFoco;
    else if(tx[b+"_c"]||tx[b+"_n"])m=tex(b,t?"#"+t:"#ffffff",AJ[b]);
    else m=o.clone();
    return guard["_"+n]=m;};
  const G=new T.Group();esc.add(G);
  const busca=(n,fn)=>{const r=lib.getObjectByName(n);if(!r)throw Error("falta la pieza "+n);r.traverse(o=>o.isMesh&&fn(o));};
  const pieza=(n,x=0,y=0,z=0,padre=G,gy=0)=>{const g=new T.Group();busca(n,o=>{const me=new T.Mesh(o.geometry,material(o.material));me.matrixAutoUpdate=false;me.matrix.copy(o.matrixWorld);me.castShadow=me.receiveShadow=true;g.add(me);});g.position.set(x,y,z);g.rotation.y=gy;padre.add(g);return g;};
  const geom=n=>{let r;busca(n,o=>{if(r)return;r=o.geometry.clone();const p=r.attributes.position,v=new Float32Array(p.count*3),q=new T.Vector3();for(let i=0;i<p.count;i++)q.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray(v,i*3);r.setAttribute("position",new T.BufferAttribute(v,3));r.userData.m=o.material;});return r;};
  const malla=(g,m,x=0,y=0,z=0,padre=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;padre.add(o);return o;};

  /* terreno y objetos de obra */
  pieza("terreno");pieza("vereda");
  pieza("arbol_a",-4.3,-.02,-3.05);pieza("arbol_b",-4.75,-.02,2.35,G,1);pieza("arbol_b",1.5,-.02,-3.65,G,2.4).scale.setScalar(1.15);
  pieza("arena",-4.55,-.02,-.55);pieza("carretilla",-4.25,0,1,G,.5);pieza("palet",4.6,0,.4);
  [[0,0,.05],[.02,.13,-.06],[-.02,.26,.09]].forEach(([x,y,g])=>pieza("saco",4.75+x,y,1.7,G,g));
  const esca=pieza("escalera",3.92,0,-1.55);esca.rotation.set(0,0,.2);const cubo=pieza("balde",3.75,0,-.8);
  {const n=movil?700:1900,mt=geom("mata"),pas=new T.InstancedMesh(mt,material(mt.userData.m),n),d=new T.Object3D();let i=0;
   while(i<n){const x=(azar()-.5)*10.7,z=(azar()-.5)*8.5;
    if((Math.abs(x)<3.35&&Math.abs(z)<2.55)||z>3.15||(x>.85&&x<2.15&&z>2)||(Math.abs(x-4.65)<.85&&z>-.3&&z<2)||Math.hypot(x+4.55,z+.55)<.8)continue;
    d.position.set(x,-.02,z);d.rotation.y=azar()*6;d.scale.setScalar(.6+azar()*.9);d.updateMatrix();pas.setMatrixAt(i++,d.matrix);}
   pas.receiveShadow=true;G.add(pas);}
  const maestro=pieza("maestro",3.95,.07,3.55,G,-.35), brazo=pieza("brazo",-.185,1.38,0,maestro);

  /* cimientos y columnas */
  const conc=tex("concreto"), acero=liso("#7C4A33",{metalness:.45,roughness:.6}), cim=[];
  [[2*X+.5,.5,0,Z],[2*X+.5,.5,0,-Z],[.5,2*Z-.5,-X,0],[.5,2*Z-.5,X,0]].forEach(([w,d,x,z])=>cim.push(malla(uvMundo(new RoundedBoxGeometry(w,.34,d,2,.025),.7),conc,x,0,z)));
  const piso=malla(uvMundo(new T.BoxGeometry(2*X-.3,.14,2*Z-.3),.4),tex("concreto","#E3DED3"),0,.1,0);
  const cols=[], varas=[];
  [[-X,Z],[X,Z],[-X,-Z],[X,-Z]].forEach(([x,z])=>{const h=alto(z);
    cols.push(malla(uvMundo(new T.BoxGeometry(.32,h,.32).translate(0,h/2,0),.8),conc,x,.17,z));
    const g=new T.Group();g.position.set(x,.1,z);G.add(g);varas.push(g);
    [[-.1,-.1],[.1,-.1],[-.1,.1],[.1,.1]].forEach(([a,b])=>malla(new T.CylinderGeometry(.016,.016,h+.45,8).translate(0,(h+.45)/2,0),acero,a,0,b,g));
    for(let i=1;i<15;i++){const s=malla(new T.TorusGeometry(.148,.008,5,4),acero,0,i*.2,0,g);s.rotation.set(Math.PI/2,0,Math.PI/4);}});

  /* ladrillos: cada uno sabe su lugar en el muro y en el palé */
  const huecos={fr:[[1,2,-1,2.12],[-2.2,-.4,.9,2.1]],at:[],iz:[[-.75,.75,.95,2.05]],de:[[-.75,.75,.95,2.05]]}, lad=[];
  const muro=(id,desde,hasta,pon)=>{for(let k=0;k<16;k++){const y=k*HIL+HIL/2;let tr=[[desde,hasta]];
    huecos[id].filter(h=>y>h[2]&&y<h[3]).forEach(h=>{tr=tr.flatMap(([a,b])=>h[1]<=a||h[0]>=b?[[a,b]]:[[a,h[0]],[h[1],b]].filter(t=>t[1]-t[0]>.05));});
    tr.forEach(([a,b])=>{let u=a,pr=k%2?LAR/2:LAR;while(u<b-.03){const fin=Math.min(b,u+pr);pr=LAR;const q=pon((u+fin)/2);if(y+HIL/2<=alto(q.z)+.02)lad.push({...q,y:y+.17,s:(fin-u-.018)/LAR,k});u=fin;}});}};
  muro("fr",-X+.17,X-.17,u=>({x:u,z:Z,g:0}));muro("at",-X+.17,X-.17,u=>({x:u,z:-Z,g:0}));
  muro("iz",-Z+.17,Z-.17,u=>({x:-X,z:u,g:Math.PI/2}));muro("de",-Z+.17,Z-.17,u=>({x:X,z:u,g:Math.PI/2}));
  lad.sort((a,b)=>a.k-b.k||Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x));
  const N=lad.length, matLad=new T.MeshStandardMaterial({map:tx.ladrillo_c,normalMap:tx.ladrillo_n,roughness:.92});
  const inst=new T.InstancedMesh(geom(movil?"ladrillo_s":"ladrillo"),matLad,N);inst.receiveShadow=true;inst.frustumCulled=false;G.add(inst);
  /* la sombra la da un ladrillo simple, para no cargar el equipo */
  const somb=new T.InstancedMesh(geom("ladrillo_s"),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),N);
  somb.instanceMatrix=inst.instanceMatrix;somb.castShadow=true;somb.frustumCulled=false;G.add(somb);
  const tonos=["#ffffff","#e9d6cf","#fff0e2","#d9c0b8","#f6dccb"].map(c=>new T.Color(c));
  lad.forEach((o,i)=>{inst.setColorAt(i,tonos[azar()*5|0]);const cp=i%36,cc=i/36|0;
    o.px=4.1+(cp%3)*.5;o.pz=-.03+((cp/3|0)%4)*.28;o.py=.22+cc*.54+(cp/12|0)*.18;
    const v=new T.Vector3(o.x,(o.y-1)*.9,o.z).normalize(),m=1.4+azar()*2.6;
    o.ex=v.x*m;o.ey=v.y*m*.8+azar()*1.1+.5;o.ez=v.z*m;o.r1=(azar()-.5)*4;o.r2=(azar()-.5)*4;});
  const m4=new T.Matrix4(),qu=new T.Quaternion(),eu=new T.Euler(),v1=new T.Vector3(),v2=new T.Vector3();let fLad="";
  const ponerLad=(b,e)=>{const fi=b.toFixed(4)+e.toFixed(4);if(fi===fLad)return;fLad=fi;
    for(let i=0;i<N;i++){const o=lad[i],t=suave(cl((b*1.16-i/N)/.16)),s=i<72?1:cl(t*12),ar=Math.sin(t*Math.PI);
      v1.set(lerp(o.px,o.x,t)+o.ex*e,lerp(o.py,o.y,t)+ar*(1.7+(i%7)*.12)+o.ey*e,lerp(o.pz,o.z,t)+o.ez*e);
      eu.set(o.r1*e+ar*1.5,o.g*t+o.r2*e,0);qu.setFromEuler(eu);v2.set(lerp(1,o.s,t)*s+1e-4,s+1e-4,s+1e-4);inst.setMatrixAt(i,m4.compose(v1,qu,v2));}
    inst.instanceMatrix.needsUpdate=true;};

  /* mortero y tarrajeo: suben con un plano de corte */
  const plano=()=>new T.Plane(new T.Vector3(0,-1,0),0), corteM=plano(), corte=plano();
  const matMor=tex("concreto","#D8D2C7",{clippingPlanes:[corteM],side:T.DoubleSide});
  const matPin=new T.MeshStandardMaterial({color:"#19A79B",normalMap:tx.tarrajeo_n,normalScale:new T.Vector2(.9,.9),clippingPlanes:[corte],clipShadows:true,side:T.DoubleSide,roughness:.92});
  const pared=(id,a,b,h1,h2,depth)=>{const s=new T.Shape();s.moveTo(a,0);s.lineTo(b,0);s.lineTo(b,h2);s.lineTo(a,h1);
    huecos[id].forEach(h=>{const p=new T.Path(),y0=Math.max(.01,h[2]);p.moveTo(h[0],y0);p.lineTo(h[0],h[3]);p.lineTo(h[1],h[3]);p.lineTo(h[1],y0);s.holes.push(p);});
    return new T.ExtrudeGeometry(s,{depth,bevelEnabled:false});};
  const espejo=id=>id==="iz"?[HB,HF]:id==="de"?[HF,HB]:id==="fr"?[HF,HF]:[HB,HB];
  const paredes=[], morteros=[], L=X+.2, D=Z+.165;
  [["fr",0,Z,0,0,1,X],["at",0,-Z,Math.PI,0,-1,X],["de",X,0,Math.PI/2,1,0,Z],["iz",-X,0,-Math.PI/2,-1,0,Z]].forEach(([id,x,z,g,nx,nz,l])=>{const[h1,h2]=espejo(id);
    const m=malla(pared(id,-l+.17,l-.17,h1-.04,h2-.04,.195).translate(0,0,-.0975),matMor,x,.17,z);m.rotation.y=g;m.castShadow=false;morteros.push(m);
    const o=new T.Group(), ex=nx?D:L;o.position.set(x+nx*.13,.17,z+nz*.13);o.rotation.y=g;malla(pared(id,-ex,ex,h1,h2,.07),matPin,0,0,0,o);G.add(o);paredes.push({id,o,x:x+nx*.13,z:z+nz*.13,nx,nz});});
  const P=id=>paredes.find(p=>p.id===id).o;
  const carp=[pieza("ventana_a",-1.3,1.5,.03,P("fr")),pieza("ventana_b",0,1.5,.03,P("de")),pieza("ventana_b",0,1.5,.03,P("iz")),pieza("puerta",1.5,1.06,.04,P("fr"))];

  /* tuberías y cables que crecen, con pulsos que viajan por dentro */
  const V=p=>new T.Vector3(...p);
  const curva=(pts,ra)=>{const c=new T.CurvePath();let a=V(pts[0]);for(let i=1;i<pts.length;i++){const b=V(pts[i]);if(i===pts.length-1){c.add(new T.LineCurve3(a,b));break;}
    const d=V(pts[i+1]),l=Math.min(ra,b.distanceTo(a)*.45,b.distanceTo(d)*.45),p=b.clone().add(a.clone().sub(b).setLength(l)),q=b.clone().add(d.clone().sub(b).setLength(l));
    c.add(new T.LineCurve3(a,p));c.add(new T.QuadraticBezierCurve3(p,b,q));a=q;}return c;};
  const flujo=(o,color,k,vel)=>{const m=liso("#fff",o),on={value:0};m.userData.on=on;m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uT:reloj,uOn:on,uC:{value:new T.Color(color)}});
    sh.vertexShader="attribute float largo;varying float vL;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvL=largo;");
    sh.fragmentShader="varying float vL;uniform float uT,uOn;uniform vec3 uC;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      float pu=smoothstep(.35,1.,.5+.5*sin(vL*${k}-uT*${vel}))*uOn;totalEmissiveRadiance+=uC*pu*.8;diffuseColor.rgb=mix(diffuseColor.rgb,uC,pu*.6);`);};m.customProgramCacheKey=()=>k+vel;return m;};
  const lados=movil?8:14;
  const tubo=(pts,r,m,unir=true)=>{const cr=curva(pts,r*2.6),LL=cr.getLength(),g=new T.TubeGeometry(cr,Math.ceil(LL*(movil?12:20)),r,lados);
    const la=new Float32Array(g.attributes.position.count);for(let i=0;i<la.length;i++)la[i]=g.attributes.uv.getX(i)*LL;g.setAttribute("largo",new T.BufferAttribute(la,1));
    const o=malla(g,m),codos=[];let acc=0;
    if(unir)for(let i=1;i<pts.length-1;i++){const a=V(pts[i-1]),b=V(pts[i]),d=V(pts[i+1]);acc+=a.distanceTo(b);
      [a,d].forEach(q=>{const di=q.clone().sub(b).normalize(),gc=new T.CylinderGeometry(r*1.28,r*1.28,r*1.7,16);gc.setAttribute("largo",new T.BufferAttribute(new Float32Array(gc.attributes.position.count).fill(-.3),1));
        const c=malla(gc,m);c.position.copy(b).addScaledVector(di,r*3.1);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),di);c.userData.t=acc/LL;codos.push(c);});}
    o.userData={n:g.index.count,codos};return o;};
  const zi=Z-.34, xi=X-.34;
  const pvc=flujo({color:"#EDEFF0",roughness:.32},"#35B6FF","5.5","5."), des=flujo({color:"#D9772B",roughness:.45},"#8A5528","3.","2."), cobre=flujo({color:"#E2A21C",roughness:.45},"#FFD773","7.","6.");
  const aguas=[
    tubo([[-5.5,.14,3],[-2.4,.14,3],[-2.4,.35,zi],[-2.4,.35,-zi],[xi,.35,-zi],[xi,.35,ZT],[XT,.35,ZT],[XT,1.6,ZT]],.055,pvc),
    tubo([[XT,2.95,ZT],[XT,2.3,ZT],[XT,2.3,-zi],[-.4,2.3,-zi],[-.4,1.25,-zi],[-.4,1.25,-1.35]],.055,pvc),
    tubo([[2.2,2.3,-zi],[2.2,1.9,-zi],[2.2,1.9,-1.2]],.055,pvc),
    tubo([[-.4,.7,-1.6],[-.4,.27,-1.6],[-.4,.27,1.2],[-.4,.1,4.45]],.1,des)];
  const luzP=[[-1.5,2.15,0],[1.5,2.15,0]];
  const cables=[
    tubo([[xi,1.4,zi-.2],[xi,2.5,zi-.2],[xi,2.5,0],[1.5,2.5,0],[1.5,2.4,0]],.026,cobre,false),
    tubo([[1.5,2.5,0],[-1.5,2.5,0],[-1.5,2.4,0]],.026,cobre,false),
    tubo([[-1.5,2.5,0],[-xi,2.5,0],[-xi,.6,0]],.026,cobre,false),
    tubo([[xi,2.5,0],[xi,2.5,-zi+.2],[xi,.6,-zi+.2]],.026,cobre,false)];
  const tablero=malla(new RoundedBoxGeometry(.1,.5,.36,2,.02),liso("#D9DDDF",{roughness:.4,metalness:.3}),xi+.05,1.3,zi-.2);
  const halo=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);
    [[0,"255,226,160,1"],[.18,"255,190,90,.45"],[.5,"255,160,60,.12"],[1,"255,150,50,0"]].forEach(([p,k])=>g.addColorStop(p,`rgba(${k})`));x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c);})();
  const focos=luzP.map(p=>{const m=pieza("foco",...p);m.traverse(o=>o.castShadow=false);
    const l=new T.PointLight("#FFB765",0,13,1.6);l.position.set(p[0],p[1]-.14,p[2]);l.castShadow=!movil;l.shadow.mapSize.set(1024,1024);l.shadow.camera.near=.12;l.shadow.bias=-.002;l.shadow.normalBias=.03;l.shadow.radius=4;l.shadow.autoUpdate=false;G.add(l);
    const h=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0,toneMapped:false}));h.position.copy(l.position);h.scale.setScalar(1.9);G.add(h);return{m,l,h};});
  const tanque=pieza("tanque",XT,0,ZT);

  /* techo */
  const inc=Math.atan((HF-HB)/(2*Z)), madera=tex("madera","#ffffff",{roughness:.8}), vigas=[], hojas=[], nH=6, an=(2*X+1)/nH;
  for(let i=0;i<4;i++){const v=malla(uvMundo(new T.BoxGeometry(2*X+.9,.13,.13),.9),madera);v.userData.z=-Z+i*(2*Z/3);vigas.push(v);}
  for(let i=0;i<nH;i++){const o=pieza("calamina");o.rotation.x=-inc;o.userData={x:-X-.5+an*(i+.5)};hojas.push(o);}

  /* lluvia y estrellas */
  const nL=750,gL=new T.BufferGeometry(),pL=new Float32Array(nL*6),dL=Array.from({length:nL},()=>({x:(azar()-.5)*14,z:(azar()-.5)*11,y:azar()*10,v:9+azar()*5}));
  gL.setAttribute("position",new T.BufferAttribute(pL,3));const matL=new T.LineBasicMaterial({color:"#E4F3FF",transparent:true,opacity:0}),lluvia=new T.LineSegments(gL,matL);lluvia.frustumCulled=false;G.add(lluvia);
  const pE=new Float32Array(420*3);for(let i=0;i<420;i++){const a=azar()*6.283,e=azar()*1.1-.3;pE.set([Math.cos(a)*Math.cos(e)*62,Math.sin(e)*62,Math.sin(a)*Math.cos(e)*62],i*3);}
  const gE=new T.BufferGeometry();gE.setAttribute("position",new T.BufferAttribute(pE,3));
  const estre=new T.Points(gE,new T.PointsMaterial({color:"#CFDCFF",size:2.4,sizeAttenuation:false,transparent:true,opacity:0,toneMapped:false}));estre.frustumCulled=false;esc.add(estre);

  /* ---------- estado ---------- */
  const claves=Object.keys(base), act={...base,e:quieto?0:1.25,az:.1}, meta={...base};
  const cA=new T.Color(),cB=new T.Color(),cM=new T.Color(ETAPAS[0][0].bg),pinM=new T.Color("#19A79B"),cOn=new T.Color("#262C66"),cSol=new T.Color("#ffeccf"),cLuna=new T.Color("#8FA8FF");
  let u={i:0,t:0,h:0},fondoPin=null,encendido=true,luz=1,visible=true,W=0,H=0,giro=0,giroM=0,punt={x:0,y:0},ult=0,abre=quieto,fSom="",arr=null;
  const destino=()=>{const fijo=u.h!==null,A=ETAPAS[u.i][fijo?0:1],B=fijo?ETAPAS[u.i][1]:ETAPAS[Math.min(8,u.i+1)][0],t=fijo?u.h:suave(u.t);
    claves.forEach(k=>meta[k]=lerp(A[k],B[k],t));const bg=o=>fondoPin&&o.bg===ROSA?fondoPin:o.bg;
    cM.copy(cA.set(bg(A))).lerp(cB.set(bg(B)),fijo?0:suave(cl((u.t-.25)/.5)));};
  const medir=()=>{W=lienzo.clientWidth;H=lienzo.clientHeight;ren.setSize(W,H,false);cam.aspect=W/H;const mv=W<800;
    cam.setViewOffset(W,H,mv?0:-W*.185,mv?H*.225:0,W,H);cam.userData.k=mv?Math.max(1.3,1.22/(W/H)*.92):Math.max(1.42,2.4/(W/H));cam.updateProjectionMatrix();};
  const crece=(l,v)=>l.forEach((o,i)=>{const t=cl(v*(l.length*.62+.5)-i*.62),p=lados*6;o.geometry.setDrawRange(0,Math.floor(o.userData.n*t/p)*p);o.visible=t>0;o.userData.codos.forEach(c=>c.visible=t>=c.userData.t);});

  /* si el equipo va lento, baja la nitidez y las sombras en vez de trabarse */
  let suma=0,cuenta=0,nivel=0,previo=0;
  const vigilar=t=>{const d=t-previo;previo=t;if(d>250||nivel>1)return;suma+=d;if(++cuenta<70)return;const m=suma/cuenta;suma=cuenta=0;
    if(m>30){nivel++;ren.setPixelRatio(nivel===1?1:.8);if(nivel===2){sol.shadow.mapSize.set(1024,1024);sol.shadow.map?.dispose();sol.shadow.map=null;}medir();}};

  const pintar=ahora=>{
    const dt=Math.min(.05,(ahora-ult)/1000||.016),s=ahora/1000;ult=ahora;reloj.value=quieto?0:s;destino();
    const k=quieto?1:1-Math.exp(-dt*7);
    claves.forEach(c=>{act[c]=lerp(act[c],meta[c],c==="e"&&!abre?1-Math.exp(-dt*2.6):k);if(Math.abs(act[c]-meta[c])<.0004)act[c]=meta[c];});
    if(act.e<.02)abre=true;
    const a=act,e=a.e,xr=a.x;
    /* la luz sube o baja de forma continua: nunca parpadea */
    luz=lerp(luz,encendido?1:0,quieto?1:1-Math.exp(-dt*9));
    const on=suave(cl(luz))*suave(cl((a.l-.1)/.3))*a.night;
    esc.background.lerp(cM.lerp(cOn,on*.6),k);matPin.color.lerp(pinM,k);
    cim.forEach((o,i)=>{const t=sale(cl(a.f*2-i*.2));o.position.y=lerp(-.6,0,t);o.scale.y=Math.max(.01,t);});
    piso.scale.setScalar(Math.max(.001,sale(cl(a.f*2-1))));
    varas.forEach((g,i)=>{g.scale.y=Math.max(.001,sale(cl(a.f*2.2-.5-i*.2)));g.visible=a.r<.98||e>.02;});
    cols.forEach(c=>{c.scale.y=Math.max(.001,cl(a.b*1.05));c.visible=a.b>.01;});
    ponerLad(a.b,e);
    const tr=xr>.02;matLad.opacity=lerp(1,.1,xr);if(matLad.transparent!==tr){matLad.transparent=tr;matLad.depthWrite=!tr;matLad.needsUpdate=true;}somb.visible=xr<.5;
    const im=Math.floor(cl(a.b*1.16-.17)*N);corteM.constant=im>=N-6?20:.17+lad[im].k*HIL-.01;
    morteros.forEach(m=>m.visible=a.b>.18&&e<.015&&!tr);esca.visible=cubo.visible=a.b>.6&&e<.02;
    corte.constant=a.c>=.995?20:.17+a.c*3.15;
    paredes.forEach(p=>{p.o.visible=a.c>.004;p.o.position.set(p.x+p.nx*e*2.7,.17+e*.5,p.z+p.nz*e*2.7);});
    const cs=sale(cl((a.c-.55)/.4));carp.forEach(g=>g.scale.setScalar(Math.max(.001,cs)));
    crece(aguas,a.w);if(a.c>.3&&e<.02)[aguas[0],aguas[3]].forEach(o=>{o.visible=false;o.userData.codos.forEach(c=>c.visible=false);});
    crece(cables,a.night>.3?a.l:a.c>.01||e>.2?1:0);
    tablero.visible=a.night>.3||a.c>.01;focos.forEach(o=>o.m.visible=tablero.visible);
    pvc.userData.on.value=des.userData.on.value=cl((a.w-.5)/.3)*cl(xr*2);cobre.userData.on.value=on;
    tanque.scale.setScalar(Math.max(.001,sale(cl(a.w*3))));
    focos.forEach(o=>{o.l.intensity=on*30;o.h.material.opacity=on*.95;});matFoco.emissiveIntensity=on*3.2;vidrio.emissiveIntensity=on;
    if(!movil&&on>.01){const f=[a.b,xr,a.w,a.c,a.r,e].map(v=>v.toFixed(2)).join();if(f!==fSom){fSom=f;focos.forEach(o=>o.l.shadow.needsUpdate=true);}}
    estre.material.opacity=cl(a.night*2-1)*lerp(.95,.45,on);
    esc.environmentIntensity=lerp(.55,.09,a.night);hemi.intensity=lerp(.6,.3,a.night);
    sol.intensity=lerp(3.1,.75,a.night)*lerp(1,.45,a.rain);sol.color.copy(cSol).lerp(cLuna,a.night);
    vigas.forEach((v,i)=>{const t=sale(cl(a.r*2.4-i*.22)),z=v.userData.z;v.position.set(0,.17+alto(z)+.07+(1-t)*5+e*1.7,z);v.scale.setScalar(Math.max(.001,cl(t*3)));});
    hojas.forEach((h,i)=>{const t=sale(cl(a.r*2.6-.9-i*.14));h.position.set(h.userData.x*(1+e*.35),.17+(HF+HB)/2+.18+(1-t)*6+e*(2.5+i*.16),0);h.rotation.z=(1-t)*(i%2?.7:-.7)+e*(i-2.5)*.1;h.scale.setScalar(Math.max(.001,cl(t*3)));});
    lluvia.visible=a.rain>.02;if(lluvia.visible){matL.opacity=a.rain*.62;
      for(let i=0;i<nL;i++){const d=dL[i];d.y-=d.v*dt;const suelo=Math.abs(d.x)<X+.5&&Math.abs(d.z)<Z+.55?alto(cl(d.z,-Z,Z))+.45:0;if(d.y<suelo)d.y=9+azar()*2;pL.set([d.x,d.y,d.z,d.x+.03,d.y+.38,d.z],i*6);}gL.attributes.position.needsUpdate=true;}
    if(!quieto){brazo.rotation.x=-.1-Math.sin(s*1.9)*.22;brazo.rotation.z=Math.sin(s*1.9+.6)*.07;maestro.rotation.y=-.35+Math.sin(s*.5)*.12;}
    giro=lerp(giro,giroM,1-Math.exp(-dt*6));if(arr===null)giroM=lerp(giroM,0,1-Math.exp(-dt*.7));
    const az=a.az+giro+(quieto?0:Math.sin(s*.35)*.05+punt.x*.09),el=cl(a.el-punt.y*.05,.1,1.2),d=a.d*cam.userData.k;
    cam.position.set(Math.sin(az)*Math.cos(el)*d,a.ty+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);cam.lookAt(0,a.ty,0);ren.render(esc,cam);
  };
  addEventListener("pointermove",ev=>{if(ev.pointerType==="mouse"&&!quieto){punt.x=ev.clientX/innerWidth*2-1;punt.y=ev.clientY/innerHeight*2-1;}if(arr!==null){giroM-=(ev.clientX-arr)*.007;arr=ev.clientX;}});
  addEventListener("pointerdown",ev=>{if(visible&&!ev.target.closest("a,button,input,label,textarea,dialog,.chat"))arr=ev.clientX;});
  ["pointerup","pointercancel"].forEach(t=>addEventListener(t,()=>arr=null));
  addEventListener("resize",medir);medir();
  const bucle=t=>{requestAnimationFrame(bucle);if(visible&&!document.hidden){pintar(t);vigilar(t);}};requestAnimationFrame(bucle);
  return{ir:(i,h,t)=>{u={i,h,t};},visible:v=>{visible=v;},color:(p,f)=>{pinM.set(p);fondoPin=f;},luz:v=>{encendido=v;},ladrillos:N,fijar:()=>{destino();Object.assign(act,meta);abre=true;esc.background.copy(cM);},brillo:()=>focos[0].l.intensity};
}
