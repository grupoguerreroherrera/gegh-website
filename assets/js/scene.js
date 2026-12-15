/* GEGH — escena 3D
   216 bloques que forman el monograma y se reorganizan en una formación por capítulo.
   Los titulares viven dentro de la escena (planos con texto, detrás de las piezas),
   cada etiqueta se une con una línea a un bloque, las piezas se apartan del puntero,
   se puede arrastrar para girar y, con el sonido activo, la onda del capítulo
   Multimedia sigue el espectro de la música.
   Three.js r160 y sus complementos van en un solo archivo local (three.r160.min.js).
   Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH), Bucaramanga.
   Propiedad de Grupo Empresarial Guerrero Herrera S.A.S. */
import * as THREE from './three.r160.min.js';
const { RoundedBoxGeometry, EffectComposer, RenderPass, GTAOPass, UnrealBloomPass, ShaderPass, OutputPass } = THREE;

const st = window.__gegh;
const canvas = document.getElementById('gl');
const N = 216, NA = 160, NB = 56, FLOOR = -3.3, FOV = 33;
const V = (x,y,z)=>new THREE.Vector3(x,y,z);
const Y = V(0,1,0), Z = V(0,0,1);
function rng(seed){let s=seed>>>0;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296}

/* ---------- formaciones: cada una entrega 216 huecos; los últimos 56 son de los bloques del acento (la H) ---------- */
const slot=(p,s,q)=>({p,s,q:q||new THREE.Quaternion()});

function monogram(){
  const A=[],B=[],radii=[2.55,2.98],d=THREE.MathUtils.degToRad(315/35);
  for(let a=0;a<35;a++)for(let r=0;r<2;r++)for(let z=0;z<2;z++){
    const th=THREE.MathUtils.degToRad(45)+(a+.5)*d,R=radii[r];
    A.push(slot(V(R*Math.cos(th),R*Math.sin(th),z*.43-.215),V(.4,R*d*.93,.4),new THREE.Quaternion().setFromAxisAngle(Z,th)));
  }
  for(let x=0;x<5;x++)for(let y=0;y<2;y++)for(let z=0;z<2;z++)A.push(slot(V(.99+x*.3,y*.43-.215,z*.43-.215),V(.28,.4,.4)));
  const col=(xs)=>{for(const x of xs)for(let j=0;j<6;j++)for(let z=0;z<2;z++)B.push(slot(V(x,(j-2.5)*.43,z*.43-.215),V(.4,.4,.4)))};
  col([-1.54,-1.11]);col([.18,.61]);
  for(const x of[-.68,-.25])for(let y=0;y<2;y++)for(let z=0;z<2;z++)B.push(slot(V(x,y*.43-.215,z*.43-.215),V(.4,.4,.4)));
  return A.concat(B);
}
function exploded(mono){
  const r=rng(7);
  return mono.map(m=>{
    const dir=m.p.clone().add(V(r()-.5,r()-.5,(r()-.5)*2)).normalize();
    const p=m.p.clone().add(dir.multiplyScalar(.9+2.9*r())); p.z+=(r()-.5)*7; p.y=Math.max(p.y,FLOOR+.5);
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(r()*6.28,r()*6.28,r()*6.28));
    return slot(p,m.s.clone().multiplyScalar(.95),q);
  });
}
function grid(){
  const A=[],B=[];
  for(let c=0;c<18;c++)for(let r=0;r<12;r++){
    const inB=c>=10&&c<=16&&r>=2&&r<=9;
    const p=V((c-8.5)*.46,(r-5.5)*.46-.52,inB?.55:((c+r)%2)*.07);
    (inB?B:A).push(slot(p,V(.4,.4,inB?.7:.4)));
  }
  return A.concat(B);
}
function lattice(){
  const all=[],r=rng(21);
  for(let x=0;x<6;x++)for(let y=0;y<6;y++)for(let z=0;z<6;z++)all.push(slot(V((x-2.5)*.74,(y-2.5)*.74-1.1,(z-2.5)*.74),V(.34,.34,.34)));
  for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
  return all;
}
const spec=new Float32Array(72), specS=new Float32Array(72); let specMix=0, beat=0; /* espectro de la música: 72 bandas */
function waveAt(j,t,o){ /* j en orden de columna: 72 barras x 3 segmentos, vivas */
  const c=Math.floor(j/3),seg=j%3,x=(c-35.5)*.15;
  let amp=(.5+.5*Math.sin(c*.31+t*1.7))*(.5+.5*Math.sin(c*.117-t*.9+1.3));
  if(specMix>.001)amp=amp*(1-specMix)+Math.min(1,specS[c]*1.9)*specMix;
  const h=(.5+3.3*amp)/3;
  o.p.set(x,FLOOR+.03+(seg+.5)*h,-x*x*.028); o.s.set(.1,h*.93,.5); o.q.identity();
}
const waveIndex=n=>n<NA?n+NB:n-NA; /* los 56 del acento son las primeras columnas: lo ya reproducido */
function wave(){const out=[];for(let n=0;n<N;n++){const o=slot(V(0,0,0),V(1,1,1));waveAt(waveIndex(n),0,o);out.push(o)}return out}
function aula(){
  const tier=k=>{const out=[],count=26+4*k,R=2+.72*k,arc=THREE.MathUtils.degToRad(210),d=arc/count;
    for(let i=0;i<count;i++){const th=THREE.MathUtils.degToRad(-15)+(i+.5)*d;
      out.push(slot(V(R*Math.cos(th),FLOOR+.2+.4*k,-R*Math.sin(th)+1.2),V(.56,.38,R*d*.86),new THREE.Quaternion().setFromAxisAngle(Y,th)))}
    return out};
  return[2,3,4,5,0,1].flatMap(tier);
}
function stairs(){
  const out=[];
  for(let k=0;k<5;k++)for(let l=0;l<=k;l++)for(let ix=0;ix<2;ix++)for(let iz=0;iz<7;iz++)
    out.push(slot(V((k-2)*1.5+(ix-.5)*.72,FLOOR+.21+l*.42,(iz-3)*.52),V(.68,.4,.48)));
  for(let m=0;m<6;m++)out.push(slot(V(3,FLOOR+.21+(5+m)*.42,0),V(.3,.4,.3)));
  return out;
}
function towers(){
  const out=[],L=[4,8,12];
  for(let t=0;t<3;t++)for(let l=0;l<L[t];l++)for(let ix=0;ix<3;ix++)for(let iz=0;iz<3;iz++)
    out.push(slot(V((t-1)*3+(ix-1)*.5,FLOOR+.21+l*.42,(iz-1)*.5),V(.46,.4,.46)));
  return out;
}
const mono=monogram();
const F=[mono,exploded(mono),grid(),lattice(),wave(),aula(),stairs(),towers(),mono];
const WAVE=4;

/* qué bloque ocupa qué hueco en cada formación */
const perm=F.map((_,k)=>{
  const a=[...Array(N).keys()];
  if(k===0||k===1||k===8)return a;
  const r=rng(100+k),sh=(lo,hi)=>{for(let i=hi-1;i>lo;i--){const j=lo+Math.floor(r()*(i-lo+1));[a[i],a[j]]=[a[j],a[i]]}};
  sh(0,NA);sh(NA,N);return a;
});
const rr=rng(3),seed=[...Array(N)].map(()=>({d:rr(),lift:.5+rr(),sx:rr()-.5,sz:rr()-.5,spin:(rr()-.5)*4.4,ax:V(rr()-.5,rr()-.5,rr()-.5).normalize(),ph:rr()*6.28}));

/* ---------- dirección por capítulo ---------- */
const INK='#0b0a0d',BONE='#efe8da',FIELD='#ece5d6',RED='#f2431a',SIG='#ff4a1c';
const C=h=>new THREE.Color(h);
const dark=(o)=>Object.assign({bg:C(INK),A:C(BONE),B:C(SIG),emB:.3,gA:0,gB:.4,bloom:.45,hemi:.55,rim:C(SIG),rimI:2.2,pool:.1,sh:.55,dust:C(BONE),float:0,sc:1,ao:1,t1:C(BONE),t2:C(SIG),oy:-.07},o);
const red=(o)=>Object.assign({bg:C(RED),A:C('#f6efe1'),B:C(INK),emB:0,gA:0,gB:0,bloom:0,hemi:1.5,rim:C('#ffffff'),rimI:.5,pool:.17,sh:.34,dust:C(BONE),float:0,sc:1,ao:.75,t1:C('#f6efe1'),t2:C(INK),oy:-.07},o);
const bone=(o)=>Object.assign({bg:C(FIELD),A:C('#141317'),B:C(SIG),emB:.12,gA:0,gB:0,bloom:0,hemi:1.7,rim:C('#ffffff'),rimI:.5,pool:.6,sh:.3,dust:C(INK),float:0,sc:1,ao:.6,t1:C('#141317'),t2:C('#e23a10'),oy:-.07},o);
const P=[
  dark({cam:[0,.5,21.5],tgt:[0,-.1,0],rot:-.34}),
  dark({cam:[0,.4,23],tgt:[0,-.2,0],rot:.45,gA:.3,float:1}),
  red({cam:[0,.3,23],tgt:[0,-.95,0],rot:-.5}),
  dark({cam:[0,2.8,19.5],tgt:[0,-1.75,0],rot:.6,bg:C('#08080b'),A:C('#24232a'),emB:1.15,gA:.8,gB:1.1,bloom:.62,hemi:.5,rim:C(BONE),rimI:1.3,ao:.5}),
  bone({cam:[0,1.3,20],tgt:[0,-1.5,0],rot:-.22}),
  dark({cam:[0,6.4,20],tgt:[0,-3.1,-.4],rot:.22,sc:.8,emB:.7,bloom:.55,hemi:.45,rimI:1.6,pool:.17}),
  red({cam:[0,2.4,20],tgt:[0,-1.5,0],rot:-.55}),
  bone({cam:[0,1.2,25],tgt:[0,-.6,0],rot:-.4,oy:.07}),
  dark({cam:[0,-1.3,24],tgt:[0,-.75,0],rot:-.24,emB:.9,gA:.35,gB:.8,bloom:.75}),
];
/* titulares dentro de la escena: la última línea va en el color de acento */
const TITLES=[['UN SOLO','TRAZO.'],['NO SOMOS','UNA FÁBRICA.'],['DISEÑO','GRÁFICO'],['SOFTWARE Y','DESARROLLO WEB'],['MULTI','MEDIA'],['FORMACIÓN','VIRTUAL'],['UN SOLO ADN.','CINCO FASES.'],['TRES FORMAS DE','TRABAJAR JUNTOS.'],['EL TRAZO','TERMINA EN UNA','CONVERSACIÓN.']];

function init(){
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})}catch(e){return}
  renderer.toneMapping=THREE.NoToneMapping;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;

  const scene=new THREE.Scene(); scene.background=C(INK); scene.fog=new THREE.FogExp2(INK,.019);
  const camera=new THREE.PerspectiveCamera(FOV,1,.1,220), camBase=new THREE.PerspectiveCamera(FOV,1,.1,220);

  const hemi=new THREE.HemisphereLight('#ffffff',INK,.55); scene.add(hemi);
  const key=new THREE.DirectionalLight('#fff6e8',3.1); key.position.set(7,11,8); key.castShadow=true;
  const big=window.innerWidth>=900; key.shadow.mapSize.set(big?4096:2048,big?4096:2048);
  const sc=key.shadow.camera; sc.left=-13;sc.right=13;sc.top=13;sc.bottom=-13;sc.near=1;sc.far=45; key.shadow.bias=-.0003; key.shadow.normalBias=.022;
  scene.add(key);
  const rim=new THREE.DirectionalLight(SIG,2.2); rim.position.set(-8,3,-9); scene.add(rim);

  function blockMat(glowHex){
    const m=new THREE.MeshStandardMaterial({roughness:.7,metalness:0});
    const u=m.userData.u={uGlow:{value:0},uGlowColor:{value:C(glowHex)}};
    m.onBeforeCompile=sh=>{
      sh.uniforms.uGlow=u.uGlow; sh.uniforms.uGlowColor=u.uGlowColor;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLocal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=position;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLocal;\nuniform float uGlow;\nuniform vec3 uGlowColor;')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nvec3 a_=abs(vLocal)*2.0;float mx_=max(a_.x,max(a_.y,a_.z));float mn_=min(a_.x,min(a_.y,a_.z));float md_=a_.x+a_.y+a_.z-mx_-mn_;totalEmissiveRadiance+=uGlowColor*smoothstep(0.78,0.97,md_)*uGlow;');
    };
    return m;
  }
  const geo=new RoundedBoxGeometry(1,1,1,3,.07);
  const matA=blockMat('#fff0d4'),matB=blockMat('#ffb59c');
  const meshA=new THREE.InstancedMesh(geo,matA,NA),meshB=new THREE.InstancedMesh(geo,matB,NB);
  for(const m of[meshA,meshB]){m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false}
  const rig=new THREE.Group(); rig.add(meshA,meshB); scene.add(rig);

  /* suelo sin horizonte: mismo color que el fondo, solo recibe sombra y un charco de luz */
  const gc=document.createElement('canvas'); gc.width=gc.height=256; const g=gc.getContext('2d');
  const gr=g.createRadialGradient(128,128,0,128,128,128); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.35,'rgba(255,255,255,.42)'); gr.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle=gr; g.fillRect(0,0,256,256);
  const pool=new THREE.Mesh(new THREE.PlaneGeometry(46,46),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(gc),transparent:true,opacity:.1,depthWrite:false,fog:false}));
  pool.rotation.x=-Math.PI/2; pool.position.y=FLOOR; scene.add(pool);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(120,120),new THREE.ShadowMaterial({opacity:.5,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.position.y=FLOOR+.004; shadow.receiveShadow=true; scene.add(shadow);

  const dr=rng(55),dn=300,dp=new Float32Array(dn*3);
  for(let i=0;i<dn;i++){dp[i*3]=(dr()-.5)*38;dp[i*3+1]=FLOOR+dr()*14;dp[i*3+2]=(dr()-.5)*30}
  const dgeo=new THREE.BufferGeometry(); dgeo.setAttribute('position',new THREE.BufferAttribute(dp,3));
  const dust=new THREE.Points(dgeo,new THREE.PointsMaterial({size:.05,transparent:true,opacity:.5,depthWrite:false,color:BONE})); scene.add(dust);

  /* ---------- titulares: planos con texto, detrás de las piezas ---------- */
  const noAO=[], lines=TITLES.map(()=>[]), unit=new THREE.PlaneGeometry(1,1);
  function buildTitles(){
    const px=170, font=`800 expanded ${px}px Archivo, "Arial Black", Arial, sans-serif`;
    TITLES.forEach((ls,k)=>ls.forEach((txt,i)=>{
      const c=document.createElement('canvas'),x=c.getContext('2d');
      const prep=()=>{x.font=font;try{x.fontStretch='expanded'}catch(e){}try{x.letterSpacing='-4px'}catch(e){}};
      prep(); const w=Math.ceil(x.measureText(txt).width)+48; c.width=w; c.height=Math.ceil(px*1.26);
      prep(); x.fillStyle='#fff'; x.textBaseline='alphabetic'; x.fillText(txt,24,px*1.0);
      const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8;
      const old=lines[k][i]; if(old){old.mesh.material.map.dispose();old.mesh.material.map=tex;old.aw=w/px;return}
      const mesh=new THREE.Mesh(unit,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false,opacity:0,color:'#fff'}));
      mesh.visible=false; mesh.renderOrder=-1; scene.add(mesh); noAO.push(mesh);
      lines[k][i]={mesh,aw:w/px,ah:1.26,tw:(w-48)/px,last:i===ls.length-1};
    }));
  }
  buildTitles();
  if(document.fonts&&document.fonts.load)document.fonts.load('800 expanded 170px Archivo').then(buildTitles,()=>{});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(buildTitles);

  /* pila de posproceso: escena, oclusión ambiental, brillo, interferencia y grano */
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});
  const composer=new EffectComposer(renderer,rt);
  composer.addPass(new RenderPass(scene,camera));
  let gtao=null;
  try{
    gtao=new GTAOPass(scene,camera,4,4,undefined,{radius:.6,distanceExponent:1.3,thickness:1.4,scale:1.2,samples:12,screenSpaceRadius:false});
    const ov=gtao.overrideVisibility.bind(gtao);
    gtao.overrideVisibility=function(){ov();for(const o of noAO)o.visible=false};
    composer.addPass(gtao);
  }catch(e){gtao=null}
  const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.5,.55,1); composer.addPass(bloom);
  const fx=new ShaderPass({
    uniforms:{tDiffuse:{value:null},uCA:{value:0},uTime:{value:0},uGrain:{value:.022},uVig:{value:.2},uGl:{value:0}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform sampler2D tDiffuse;uniform float uCA,uTime,uGrain,uVig,uGl;varying vec2 vUv;
      float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){vec2 uv=vUv;
        if(uGl>.001){float tk=floor(uTime*11.);float n=hash(vec2(floor(uv.y*34.),tk));uv.x+=(n-.5)*uGl*.085*step(.7,n);
          float n2=hash(vec2(floor(uv.y*7.),tk*.5+3.));uv.x+=(n2-.5)*uGl*.018;}
        vec2 c=uv-.5;float d=dot(c,c);vec2 off=c*(uCA+uGl*.012)*(.35+d*3.);
        vec3 col=vec3(texture2D(tDiffuse,uv+off).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-off).b);
        col*=1.-uVig*smoothstep(.08,.6,d);
        col+=(hash(vUv*vec2(1733.,977.)+fract(uTime)*91.)-.5)*uGrain*(.35+col);
        gl_FragColor=vec4(max(col,0.),1.);}`
  });
  composer.addPass(fx); composer.addPass(new OutputPass());

  /* niveles de calidad: baja solo si el equipo no sostiene los cuadros */
  let W=1,H=1,distMul=1,narrow=false,tier=0,repick=true;
  function resize(){
    W=window.innerWidth;H=window.innerHeight; narrow=!st.sticky;
    const cap=tier===0?1.75:tier===1?1.25:1, dpr=Math.min(window.devicePixelRatio||1,cap);
    renderer.setPixelRatio(dpr); renderer.setSize(W,H,false); composer.setPixelRatio(dpr); composer.setSize(W,H);
    if(gtao)gtao.enabled=tier===0&&!narrow;
    camera.aspect=W/H; distMul=camera.aspect<1.3?1+(1.3-camera.aspect)*1.25:1; repick=true;
  }
  window.addEventListener('resize',resize); resize();

  /* puntero: paralaje, apartar piezas y arrastrar para girar */
  const mouse={x:0,y:0,sx:0,sy:0,on:0,k:0};
  const fine=window.matchMedia('(pointer:fine)').matches;
  let drag=null,rotU=0;
  window.addEventListener('pointermove',e=>{
    mouse.x=e.clientX/W-.5;mouse.y=e.clientY/H-.5;mouse.on=1;
    if(drag){rotU+=(e.clientX-drag)*.0065;drag=e.clientX}
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{mouse.on=0});
  window.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||e.button!==0||st.reduce)return;
    if(e.target.closest&&e.target.closest('a,button,.call,#panel,.ui'))return;
    drag=e.clientX;document.documentElement.classList.add('dragging');
  });
  const endDrag=()=>{drag=null;document.documentElement.classList.remove('dragging')};
  window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);window.addEventListener('blur',endDrag);

  /* ---------- líneas que unen cada etiqueta con una pieza ---------- */
  const svg=document.getElementById('wires'),NS='http://www.w3.org/2000/svg',wires=[];
  for(let i=0;i<5;i++){const p=document.createElementNS(NS,'path'),r=document.createElementNS(NS,'rect');r.setAttribute('width',7);r.setAttribute('height',7);svg.appendChild(p);svg.appendChild(r);wires.push({p,r})}
  const callEls=[...document.querySelectorAll('.ch')].map(s=>[...s.querySelectorAll('.call')]);
  const pos=new Float32Array(N*3), scr=new Float32Array(N*2), v3=V(0,0,0);
  let anchors=[],pickedK=-1,wireA=0;
  function project(i){v3.set(pos[i*3],pos[i*3+1],pos[i*3+2]).applyMatrix4(rig.matrixWorld).project(camera);scr[i*2]=(v3.x*.5+.5)*W;scr[i*2+1]=(-v3.y*.5+.5)*H}
  function pick(k){
    for(let i=0;i<N;i++)project(i);
    const used=new Set(); anchors=[];
    callEls[k].slice(0,5).forEach(el=>{
      const r=el.getBoundingClientRect(),up=el.hasAttribute('data-up'),left=r.left+r.width/2<W/2;
      const tx=up?r.left+Math.min(r.width,260)/2:left?r.right+(W/2-r.right)*.6:r.left-(r.left-W/2)*.6, ty=up?H*.47:r.top+8;
      let best=-1,bd=1e9;
      for(let i=0;i<N;i++){if(used.has(i))continue;const dx=scr[i*2]-tx,dy=(scr[i*2+1]-ty)*1.6,d=dx*dx+dy*dy;if(d<bd){bd=d;best=i}}
      used.add(best);anchors.push({el,i:best,up,left});
    });
    pickedK=k;repick=false;
  }
  function drawWires(k,alpha){
    svg.style.opacity=alpha.toFixed(3);
    for(let j=0;j<wires.length;j++){
      const w=wires[j],a=anchors[j];
      if(!a||alpha<.01){w.p.setAttribute('d','');w.r.setAttribute('visibility','hidden');continue}
      project(a.i); const ax=scr[a.i*2],ay=scr[a.i*2+1],r=a.el.getBoundingClientRect();
      let d;
      if(a.up){const x0=r.left+3,y0=r.top-8;d=`M${x0} ${y0}V${y0-14}L${ax.toFixed(1)} ${ay.toFixed(1)}`}
      else if(a.left){const x0=r.right+8,y0=r.top+8;d=`M${x0} ${y0}H${x0+16}L${ax.toFixed(1)} ${ay.toFixed(1)}`}
      else{const x0=r.left-8,y0=r.top+8;d=`M${x0} ${y0}H${x0-16}L${ax.toFixed(1)} ${ay.toFixed(1)}`}
      w.p.setAttribute('d',d);w.r.setAttribute('visibility','visible');w.r.setAttribute('x',(ax-3.5).toFixed(1));w.r.setAttribute('y',(ay-3.5).toFixed(1));
    }
  }

  /* ---------- cuadro ---------- */
  const a={p:V(0,0,0),s:V(1,1,1),q:new THREE.Quaternion()},b={p:V(0,0,0),s:V(1,1,1),q:new THREE.Quaternion()};
  const p=V(0,0,0),s=V(1,1,1),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),M=new THREE.Matrix4(),inv=new THREE.Matrix4();
  const camP=V(0,0,0),camT=V(0,0,0),ro=V(0,0,0),rd=V(0,0,0),ndc=new THREE.Vector2(),ray=new THREE.Raycaster(),lerp=THREE.MathUtils.lerp;
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, sm=x=>x*x*(3-2*x), clamp01=x=>Math.min(Math.max(x,0),1);
  const tanH=Math.tan(THREE.MathUtils.degToRad(FOV/2));
  function read(k,n,t,o){if(k===WAVE){waveAt(waveIndex(n),t,o);return}const f=F[k][n];o.p.copy(f.p);o.s.copy(f.s);o.q.copy(f.q)}

  function placeTitles(sv,oy){
    const d=camBase.position.distanceTo(camT)+5.5, Hv=2*d*tanH, Wv=Hv*camera.aspect;
    for(let k=0;k<lines.length;k++){
      const ls=lines[k],dk=sv-k,vis=1-sm(clamp01((Math.abs(dk)-.08)/.4));
      if(vis<.004){for(const l of ls)l.mesh.visible=false;continue}
      const n=ls.length; let maxTw=0; for(const l of ls)maxTw=Math.max(maxTw,l.tw);
      const zone=narrow?.2:(n>2?.37:.3), E=Math.min((narrow?.9:.82)*Wv/maxTw, zone*Hv/(n*.84)), pitch=.84*E/Hv, top=narrow?.105:.115;
      const A=P[k];
      ls.forEach((l,i)=>{
        const fy=top+(i+.5)*pitch, ys=1-2*fy-2*oy, xs=(i%2?1:-1)*dk*1.25;
        l.mesh.position.set(xs*Wv/2,ys*Hv/2,-d).applyMatrix4(camBase.matrixWorld);
        l.mesh.quaternion.copy(camBase.quaternion); l.mesh.scale.set(l.aw*E,l.ah*E,1);
        l.mesh.material.opacity=vis; l.mesh.material.color.copy(l.last?A.t2:A.t1); l.mesh.visible=true;
      });
    }
  }

  function draw(sv,t,vel,tsv){
    const k=Math.min(Math.floor(sv),F.length-2),f=Math.min(Math.max(sv-k,0),1),f2=Math.min(Math.max((f-.04)/.92,0),1);
    const A=P[k],B=P[k+1],e=sm(f),pulse=Math.sin(Math.PI*f),fl=lerp(A.float,B.float,e);

    /* cámara y conjunto primero: el rayo del puntero y los titulares dependen de ellos */
    const idle=st.reduce?0:1, w3=Math.max(0,1-Math.abs(sv-3));
    const scl=lerp(A.sc,B.sc,e); rig.scale.setScalar(scl); rig.position.y=FLOOR*(1-scl);
    rig.rotation.y=lerp(A.rot,B.rot,e)+idle*(Math.sin(t*.22)*.1+w3*Math.sin(t*.32)*.75)+rotU;
    camP.set(lerp(A.cam[0],B.cam[0],e),lerp(A.cam[1],B.cam[1],e),(lerp(A.cam[2],B.cam[2],e)+pulse*2.4)*distMul);
    camT.set(lerp(A.tgt[0],B.tgt[0],e),lerp(A.tgt[1],B.tgt[1],e),lerp(A.tgt[2],B.tgt[2],e));
    const oy=narrow?.13:lerp(A.oy,B.oy,e);
    camBase.position.copy(camP); camBase.lookAt(camT); camBase.updateMatrixWorld();
    placeTitles(tsv===undefined?sv:tsv,oy);
    camP.x+=mouse.sx*1.5; camP.y+=-mouse.sy*.8;
    camera.position.copy(camP); camera.lookAt(camT);
    camera.setViewOffset(W,H,0,oy*H,W,H);
    camera.updateMatrixWorld(); rig.updateMatrixWorld();

    const repel=fine&&!narrow&&!st.reduce&&drag===null?mouse.k:0, R=1.7/scl;
    if(repel>.01){ndc.set(mouse.sx*2,-mouse.sy*2);ray.setFromCamera(ndc,camera);inv.copy(rig.matrixWorld).invert();ro.copy(ray.ray.origin).applyMatrix4(inv);rd.copy(ray.ray.direction).transformDirection(inv)}

    for(let i=0;i<N;i++){
      const sd=seed[i],na=perm[k][i],nb=perm[k+1][i];
      read(k,na,t,a); read(k+1,nb,t,b);
      const ord=nb<NA?nb/NA:(nb-NA)/NB, delay=.6*ord+.4*sd.d;
      const u=ease(Math.min(Math.max((f2-delay*.42)/.58,0),1)),lift=Math.sin(Math.PI*u);
      p.lerpVectors(a.p,b.p,u); p.y+=lift*sd.lift*1.5; p.x+=lift*sd.sx*1.6; p.z+=lift*sd.sz*2.2;
      if(fl>0&&!st.reduce){p.x+=Math.sin(t*.4+sd.ph)*.16*fl;p.y+=Math.sin(t*.33+sd.ph*1.7)*.2*fl;p.z+=Math.cos(t*.37+sd.ph*.9)*.16*fl}
      q.slerpQuaternions(a.q,b.q,u); if(lift>.001){q2.setFromAxisAngle(sd.ax,lift*sd.spin);q.multiply(q2)}
      if(repel>.01){
        const vx=p.x-ro.x,vy=p.y-ro.y,vz=p.z-ro.z,tt=vx*rd.x+vy*rd.y+vz*rd.z;
        const dx=vx-rd.x*tt,dy=vy-rd.y*tt,dz=vz-rd.z*tt,dist=Math.sqrt(dx*dx+dy*dy+dz*dz);
        if(dist<R){const kk=1-dist/R,push=kk*kk*.85*repel/(dist+1e-4);p.x+=dx*push;p.y+=dy*push;p.z+=dz*push;q2.setFromAxisAngle(sd.ax,kk*kk*.9*repel);q.multiply(q2)}
      }
      if(p.y<FLOOR+.18)p.y=FLOOR+.18;
      s.lerpVectors(a.s,b.s,u);
      pos[i*3]=p.x;pos[i*3+1]=p.y;pos[i*3+2]=p.z;
      M.compose(p,q,s); if(i<NA)meshA.setMatrixAt(i,M);else meshB.setMatrixAt(i-NA,M);
    }
    meshA.instanceMatrix.needsUpdate=true; meshB.instanceMatrix.needsUpdate=true;

    scene.background.lerpColors(A.bg,B.bg,e); scene.fog.color.copy(scene.background); scene.fog.density=.019/distMul; hemi.groundColor.copy(scene.background);
    matA.color.lerpColors(A.A,B.A,e); matB.color.lerpColors(A.B,B.B,e);
    matB.emissive.lerpColors(A.B,B.B,e); matB.emissiveIntensity=lerp(A.emB,B.emB,e)+beat*.9;
    const lum=scene.background.r*.2126+scene.background.g*.7152+scene.background.b*.0722, darkness=1-Math.min(lum/.2,1);
    matA.userData.u.uGlow.value=lerp(A.gA,B.gA,e)+pulse*.8*darkness; matB.userData.u.uGlow.value=lerp(A.gB,B.gB,e)+pulse*.8*darkness;
    bloom.strength=lerp(A.bloom,B.bloom,e)+(pulse*.22+beat*.3)*darkness;
    if(gtao)gtao.blendIntensity=lerp(A.ao,B.ao,e);
    hemi.intensity=lerp(A.hemi,B.hemi,e); rim.color.lerpColors(A.rim,B.rim,e); rim.intensity=lerp(A.rimI,B.rimI,e);
    pool.material.opacity=lerp(A.pool,B.pool,e); shadow.material.opacity=lerp(A.sh,B.sh,e);
    dust.material.color.lerpColors(A.dust,B.dust,e); dust.rotation.y=st.reduce?0:t*.012;

    /* etiquetas: se eligen las piezas al llegar al capítulo y la línea las sigue */
    const kn=Math.round(sv), settled=Math.abs(sv-kn)<.035;
    if(!narrow&&settled&&(repick||pickedK!==kn)&&st.o[kn]>.9)pick(kn);
    const want=!narrow&&pickedK===kn&&settled?st.o[kn]:0;
    wireA+=(want-wireA)*(st.snap?1:want>wireA?.07:.35); drawWires(kn,wireA);

    const gl=st.reduce?0:sm(clamp01((f-.3)/.2))*sm(clamp01((.7-f)/.2));
    fx.uniforms.uGl.value=gl*.9;
    fx.uniforms.uCA.value=st.reduce?0:Math.min(.0016+Math.abs(vel)*.004+pulse*.002,.0055);
    fx.uniforms.uTime.value=t; fx.uniforms.uVig.value=lerp(.34,.12,Math.min(lum/.5,1));
    composer.render();
  }

  /* entrada: al cruzar la compuerta, las piezas sueltas arman el monograma */
  let intro=(!st.reduce&&st.target<.02)?0:1;
  let cur=intro<1?1:st.target,last=performance.now(),vel=0,acc=0,frames=0;
  function loop(now){
    const raw=(now-last)/1000,dt=Math.min(raw,.05); last=now;
    const prev=cur;
    if(intro<1){
      if(st.entered)intro=Math.min(1,intro+dt/2.6); /* antes de entrar, las piezas flotan sueltas */
      if(st.target>.06)intro=1; else cur=1-ease(intro);
    }else cur=st.reduce?st.target:cur+(st.target-cur)*(1-Math.exp(-dt*5.5));
    vel=lerp(vel,intro<1?0:(cur-prev)/Math.max(dt,.001),.2);
    mouse.sx+=(mouse.x-mouse.sx)*.06; mouse.sy+=(mouse.y-mouse.sy)*.06; mouse.k+=(mouse.on-mouse.k)*.06;
    if(drag===null)rotU*=Math.exp(-dt*1.4);
    music(dt); draw(cur,now/1000,vel,intro<1?-(1-ease(intro))*.46:undefined);
    if(raw<.25){acc+=raw;frames++;if(frames>=90){if(acc/frames>.027&&tier<2){tier++;resize()}acc=0;frames=0}}
    requestAnimationFrame(loop);
  }

  /* ---------- música: la pista la maneja audio.js; aquí solo se lee su espectro ---------- */
  function music(dt){
    const au=st.audio, ok=!!(au&&au.spectrum&&au.spectrum(spec));
    specMix+=((ok?1:0)-specMix)*Math.min(1,dt*3);
    let bass=0;
    if(ok){for(let i=0;i<72;i++){specS[i]+=(spec[i]-specS[i])*.45;if(i<8)bass+=specS[i]}bass/=8}
    beat+=((st.reduce?0:bass)-beat)*.3;
  }

  /* modo de prueba: con window.__GEGH_MANUAL no arranca el bucle y se dibuja a mano con __gegh.draw */
  st.draw=draw; st.resize=resize;
  draw(window.__GEGH_MANUAL?st.target:cur,0,0);
  document.documentElement.classList.add('gl');
  if(!window.__GEGH_MANUAL)requestAnimationFrame(loop);
}
init();
