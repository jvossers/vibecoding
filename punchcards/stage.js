/* Everything three.js. Units are inches except in the "stack" set. */
import * as T from 'three';
import {CARD,ROWS,colX,rowY,decode,punch,contact,TIMES,POCKETS} from './card.js';

/* 5x7 dot characters, like the print line of a 029 (columns, bit 0 at the top) */
const DOTS=(()=>{const o={},s=`! 00005F0000|" 0007000700|# 147F147F14|$ 242A7F2A12|% 2313086462|& 3649562050|' 0005030000|( 001C224100|) 0041221C00|* 2A1C7F1C2A|+ 08083E0808|, 0050300000|- 0808080808|. 0060600000|/ 2010080402|0 3E5149453E|1 00427F4000|2 4261514946|3 2141454B31|4 1814127F10|5 2745454539|6 3C4A494930|7 0171090503|8 3649494936|9 064949291E|: 0036360000|; 0056360000|< 0814224100|= 1414141414|> 0041221408|? 0201510906|@ 324979413E|A 7E1111117E|B 7F49494936|C 3E41414122|D 7F4141221C|E 7F49494941|F 7F09090901|G 3E4149497A|H 7F0808087F|I 00417F4100|J 2040413F01|K 7F08142241|L 7F40404040|M 7F020C027F|N 7F0408107F|O 3E4141413E|P 7F09090906|Q 3E4151215E|R 7F09192946|S 4649494931|T 01017F0101|U 3F4040403F|V 1F2040201F|W 3F4038403F|X 6314081463|Y 0708700807|Z 6151494543|_ 4040404040`;
  s.split('|').forEach(e=>{o[e[0]]=e.slice(2).match(/../g).map(h=>parseInt(h,16))});o['|']=[0,0,127,0,0];return o})();

const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=(c,rn)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=rn.capabilities.getMaxAnisotropy();return t};
const BUFF='#f0dcab',INK='#3d4d63';

function outline(g,s){const w=CARD.w*s,h=CARD.h*s,r=.13*s,cx=.25*s,cy=.43*s;
  g.beginPath();g.moveTo(cx,0);g.lineTo(w-r,0);g.arcTo(w,0,w,r,r);g.lineTo(w,h-r);g.arcTo(w,h,w-r,h,r);g.lineTo(r,h);g.arcTo(0,h,0,h-r,r);g.lineTo(0,cy);g.closePath()}
const arts={};
function art(W){ // the preprinted form: digits in rows 0-9, column numbers below rows 0 and 9
  if(arts[W])return arts[W];
  const s=W/CARD.w,c=cvs(W,Math.round(CARD.h*s)),g=c.getContext('2d');outline(g,s);g.fillStyle=BUFF;g.fill();g.save();g.clip();
  let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;
  for(let i=0;i<W*1.2;i++){g.fillStyle=rnd()<.5?'rgba(255,250,230,.25)':'rgba(140,100,40,.09)';g.fillRect(rnd()*W,rnd()*c.height,1+rnd()*7,1)}
  g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';
  for(let k=1;k<=80;k++){const x=(colX(k)+CARD.w/2)*s;
    g.font=`500 ${.115*s}px "IBM Plex Sans",sans-serif`;
    for(let i=2;i<12;i++)g.fillText(ROWS[i],x,(CARD.h/2-rowY(i))*s,.06*s);
    g.font=`500 ${.05*s}px sans-serif`;
    for(const i of [2,11])g.fillText(k,x,(CARD.h/2-rowY(i)+.125)*s,.07*s)}
  g.restore();return arts[W]=c;
}

export function makeStage(canvas,wrap){
  const rn=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  rn.setPixelRatio(Math.min(devicePixelRatio||1,2));rn.toneMapping=T.NoToneMapping;
  rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;
  const sc=new T.Scene();sc.background=new T.Color('#1c57a5');
  const cam=new T.PerspectiveCamera(28,1,.1,300);
  { const e=new T.Scene();e.background=new T.Color('#c4c9d2');
    const pane=(w,h,x,y,z,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(i,i,i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
    pane(4,2,-3,4,2,5);pane(1,5,5,1,1,3);
    const pm=new T.PMREMGenerator(rn);sc.environment=pm.fromScene(e,.04).texture;sc.environmentIntensity=.75;pm.dispose(); }
  const key=new T.DirectionalLight('#fff4e0',2.05);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0008;key.shadow.radius=2;sc.add(key,key.target);
  const light=(x,y,z,tx,ty,tz,r)=>{key.position.set(x,y,z);key.target.position.set(tx,ty,tz);const c=key.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=.5;c.far=80;c.updateProjectionMatrix()};

  const steel=new T.MeshStandardMaterial({color:'#aeb9c6',metalness:.85,roughness:.32});
  const dark=new T.MeshStandardMaterial({color:'#26354a',metalness:.3,roughness:.55});
  const enamel=new T.MeshStandardMaterial({color:'#164785',roughness:.7});
  const box=(w,h,d,m,x=0,y=0,z=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};
  const cyl=(r,l,m,x,y,z)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r,l,40),m);o.rotation.z=Math.PI/2;o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o};

  /* ---------- a card: printed front, plain back, holes cut by alpha so light passes through ---------- */
  const plane=new T.PlaneGeometry(CARD.w,CARD.h);
  function makeCard(W=1024){
    const s=W/CARD.w,H=Math.round(CARD.h*s),fc=cvs(W,H),bc=cvs(W/2,H/2),ft=tex(fc,rn),bt=tex(bc,rn);
    const mk=(t,o)=>new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.85,...o});
    const f=new T.Mesh(plane,mk(ft)),b=new T.Mesh(plane,mk(bt));b.rotation.y=Math.PI;f.position.z=CARD.t/2;b.position.z=-CARD.t/2;
    f.castShadow=b.castShadow=f.receiveShadow=b.receiveShadow=true;f.material.shadowSide=T.DoubleSide;
    const o=new T.Group();o.add(f,b);
    o.draw=({cols,print=true,bands=null,label=null,stripe=null})=>{
      const cut=(g,k,flip)=>{g.globalCompositeOperation='destination-out';g.fillStyle='#000';
        cols.forEach((m,c)=>{if(m)for(let i=0;i<12;i++)if(m>>i&1){let x=colX(c+1);if(flip)x=-x;g.fillRect((x+CARD.w/2-CARD.hw/2)*k,(CARD.h/2-rowY(i)-CARD.hh/2)*k,CARD.hw*k,CARD.hh*k)}});g.globalCompositeOperation='source-over'};
      let g=fc.getContext('2d');g.clearRect(0,0,W,H);g.drawImage(art(W),0,0);
      g.globalCompositeOperation='source-atop';
      if(bands)for(const[a,z,c]of bands){g.fillStyle=c;const x=(colX(a)+CARD.w/2-CARD.pitch/2)*s;g.fillRect(x,0,(z-a+1)*CARD.pitch*s,H)}
      if(stripe){g.fillStyle=stripe;g.fillRect(0,.17*s,W,.09*s)}
      if(print){g.fillStyle='#1b2433';const p=.0125*s;cols.forEach((m,c)=>{const d=DOTS[decode(m)];if(!d)return;const x0=(colX(c+1)+CARD.w/2)*s-2.5*p,y0=.035*s;
        d.forEach((v,i)=>{for(let j=0;j<7;j++)if(v>>j&1)g.fillRect(x0+i*p,y0+j*p*1.15,p*1.02,p*1.15)})})}
      if(label){g.fillStyle='rgba(240,220,171,.88)';g.fillRect(.32*W,.04*H,.36*W,.6*H);g.fillStyle='#12243f';g.font=`700 ${H*.62}px Rokkitt,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(label,W/2,H*.37)}
      cut(g,s);ft.needsUpdate=true;
      const k=s/2;g=bc.getContext('2d');g.clearRect(0,0,W,H);g.save();g.translate(W/2,0);g.scale(-1,1);outline(g,k);g.fillStyle='#e6d09b';g.fill();g.restore();
      if(label){g.save();g.translate(W/4,H/4);g.rotate(Math.PI);g.fillStyle='#12243f';g.font=`700 ${H*.37}px Rokkitt,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(label,0,H*.02);g.restore()}
      cut(g,k,true);bt.needsUpdate=true;
    };
    o.canvas=fc;o.free=()=>{ft.dispose();bt.dispose();f.material.dispose();b.material.dispose()};
    return o;
  }

  const sets={};const set=n=>{const g=new T.Group();g.visible=false;sc.add(g);return sets[n]=g};

  /* ---------- bench: one upright card in front of a wall, light shining through the holes ---------- */
  const bench=set('bench');
  const wall=new T.Mesh(new T.PlaneGeometry(80,80),new T.MeshStandardMaterial({color:'#2464b8',roughness:.95,envMapIntensity:.5}));wall.position.z=-1.1;wall.receiveShadow=true;bench.add(wall);
  const card=makeCard(2048);bench.add(card);
  const cursor=new T.Mesh(new T.PlaneGeometry(CARD.pitch*1.1,CARD.h),new T.MeshBasicMaterial({color:'#ffb71b',transparent:true,opacity:.38,depthWrite:false}));cursor.position.z=.012;bench.add(cursor);
  const station=new T.Group();bench.add(station);
  station.add(box(.17,3.4,.22,dark,0,0,.6));
  const pinMat=steel,pins=ROWS.map((_,i)=>{const p=box(CARD.hw,CARD.hh,.42,pinMat,0,rowY(i),.36);station.add(p);return p});
  const N=90,chips=new T.InstancedMesh(new T.BoxGeometry(CARD.hw,CARD.hh,.007),new T.MeshStandardMaterial({color:BUFF,roughness:.9}),N),cs=[];let ci=0;
  chips.frustumCulled=false;chips.castShadow=true;bench.add(chips);for(let i=0;i<N;i++)cs.push({p:new T.Vector3(0,-99,0),v:new T.Vector3(),r:new T.Euler(),w:new T.Vector3(),on:false});
  let pinT=0,pinMask=0;
  function chip(c,mask){pinMask=mask;pinT=1;for(let i=0;i<12;i++)if(mask>>i&1){const k=cs[ci++%N];k.on=true;k.p.set(colX(c),rowY(i),-.03);k.v.set((Math.random()-.5)*.7,Math.random()*.4,-.4-Math.random()*.9);k.r.set(0,0,0);k.w.set(Math.random()*12-6,Math.random()*12-6,Math.random()*8-4)}}

  /* ---------- program deck, fanned down the wall ---------- */
  let fan=[];const deckG=new T.Group();bench.add(deckG);
  function clearFan(){fan.forEach(c=>{deckG.remove(c);c.free()});fan=[]}
  const fanSlot=i=>({x:0,y:1.5-i*.42,z:-.9+i*.1,rz:0});
  function setFan(decks){clearFan();fan=decks.map((cols,i)=>{const c=makeCard(1024);c.draw({cols});const s=fanSlot(i);c.position.set(s.x,s.y,s.z);c.to={...s};deckG.add(c);return c})}
  function fanTo(order,scatter){order.forEach((k,i)=>{const s=fanSlot(i),c=fan[k];c.to=scatter?{x:(Math.random()-.5)*2.4,y:s.y+(Math.random()-.5)*2.2,z:s.z,rz:(Math.random()-.5)*1.5}:s})}

  /* ---------- reader: brushes above a contact roller, card face up and 9-edge first ---------- */
  const reader=set('reader');
  { const f=new T.Mesh(new T.PlaneGeometry(80,80),wall.material);f.rotation.x=-Math.PI/2;f.position.y=-1.3;f.receiveShadow=true;reader.add(f); }
  reader.add(cyl(.45,7.7,steel,0,-.462,0),cyl(.16,7.7,dark,0,-.17,-1.05),cyl(.16,7.7,dark,0,-.17,1.05));
  const rcard=makeCard(2048);rcard.rotation.x=-Math.PI/2;reader.add(rcard);
  reader.add(box(7.7,.2,.26,dark,0,.78,-.32));
  const brushM=new T.MeshBasicMaterial({color:'#fff'}),brushes=new T.InstancedMesh(new T.CylinderGeometry(.017,.011,.78,6),brushM,80);
  { const m=new T.Matrix4(),q=new T.Quaternion().setFromEuler(new T.Euler(-.4,0,0));for(let c=1;c<=80;c++){m.compose(new T.Vector3(colX(c),.355,-.155),q,new T.Vector3(1,1,1));brushes.setMatrixAt(c-1,m);brushes.setColorAt(c-1,new T.Color('#8d9aab'))}brushes.frustumCulled=false;reader.add(brushes); }
  /* counter wheels and their wires */
  const wheelsG=new T.Group();reader.add(wheelsG);const wheels=[],wires=[];const FACE=.42;
  const digT=[...'0123456789'].map(d=>{const c=cvs(128,128),g=c.getContext('2d');g.fillStyle='#f4f6f9';g.fillRect(0,0,128,128);g.fillStyle='#12243f';g.font='700 118px Rokkitt,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(d,64,70);return tex(c,rn)});
  const digM=digT.map(t=>new T.MeshStandardMaterial({map:t,roughness:.6}));
  for(let i=0;i<3;i++){const g=new T.Group(),x=(i-1)*.66;g.position.set(x,1.75,-.75);
    const b=cyl(.6,.56,dark,0,0,0);g.add(b);for(const s of[-1,1])g.add(cyl(.63,.035,steel,s*.28,0,0));
    for(let k=0;k<10;k++){const th=-k*Math.PI/5,p=new T.Mesh(new T.PlaneGeometry(.44,.35),digM[k]);p.rotation.x=-th;p.position.set(0,Math.sin(th)*.612,Math.cos(th)*.612);g.add(p)}
    wheels.push(g);wheelsG.add(g);
    const cv=new T.CatmullRomCurve3([new T.Vector3(colX(39+i),.86,-.34),new T.Vector3(colX(39+i)+(i-1)*.2,1.0,-.32),new T.Vector3(x,1.12,-.55)]);
    const w=new T.Mesh(new T.TubeGeometry(cv,20,.022,8),new T.MeshBasicMaterial({color:'#8d9aab'}));wires.push(w);wheelsG.add(w)}
  wheelsG.add(cyl(.1,2.6,steel,0,1.75,-.75));
  const R={u:-3,cols:punch(''),vals:[0,0,0],clutch:[0,0,0]};
  const cOn=new T.Color('#ffb71b'),cOff=new T.Color('#a7b3c2');

  /* ---------- sorter: 13 pockets running away from the feed ---------- */
  const sorter=set('sorter');const PZ=2.1,pz=j=>-2.2-j*PZ;
  { const f=new T.Mesh(new T.PlaneGeometry(120,120),wall.material);f.rotation.x=-Math.PI/2;f.position.y=-3.4;f.receiveShadow=true;sorter.add(f);
    for(let j=0;j<=13;j++)sorter.add(box(7.9,1.5,.07,enamel,0,-2.55,-1.15-j*PZ));
    for(const s of[-1,1])sorter.add(box(.14,1.7,13*PZ+.2,dark,s*4,-2.5,-1.15-6.5*PZ));
    sorter.add(box(8.2,.5,4.2,dark,0,-.9,3.4));sorter.add(cyl(.28,7.6,steel,0,-.3,.2));
    const br=box(.12,.5,.12,new T.MeshBasicMaterial({color:'#ffb71b'}),0,.35,.2);br.castShadow=false;sorter.add(br);sorter.add(box(8,.16,.3,steel,0,.66,.2));sorter.brush=br;
    /* chute blades: one per hole position, stacked, each ending at its pocket */
    for(let j=1;j<=12;j++){const L=pz(j)+PZ*.42,z0=-.35;for(const s of[-1,1])sorter.add(box(.16,.02,z0-L,steel,s*3.3,lvl(j)-.05,(z0+L)/2))} }
  function lvl(j){return .02+j*.075}
  let S={cards:[],t:0,run:null};
  function hop(i,n){return{x:0,y:-.6+i*.07,z:3.4,rx:Math.PI/2}}
  function setSort(list){S.cards.forEach(c=>{sorter.remove(c);c.free()});S.run=null;S.cards=list.map((k,i)=>{const c=makeCard(512);c.draw({cols:k.cols,label:k.label});c.key=k;const h=hop(i);c.position.set(h.x,h.y,h.z);c.rotation.x=h.rx;sorter.add(c);return c})}
  function runSort(route,after,cb,onPocket){ // route in feed order, after = regathered order of keys
    const cnt={};const items=S.cards.map((c,i)=>{const j=POCKETS.indexOf(route[i]),n=cnt[j]=(cnt[j]??-1)+1;return{c,j,n,i,start:i*.42,hit:false,sy:c.position.y}});
    S.run={items,after,cb,onPocket,t:0,phase:0};
  }
  const ez=t=>t<0?0:t>1?1:t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
  function stepSort(dt){const r=S.run;if(!r)return;r.t+=dt;
    if(!r.phase){let all=true;for(const e of r.items){const t=r.t-e.start,c=e.c;if(t<=0){c.position.y=Math.max(-.6+(e.i-Math.min(e.i,r.t/.42))*.07,-.6);all=false;continue}
        const zEnd=pz(e.j)+.1,trip=.55+e.j*.075,y=lvl(e.j);
        if(t<.5){const k=ez(t/.5);c.position.set(0,mix(-.5,y,k),mix(3.4,-.6,t/.5));all=false}
        else if(t<.5+trip){c.position.set(0,y,mix(-.6,zEnd,(t-.5)/trip));all=false;if(!e.lit){e.lit=1;r.onPocket?.(e,true)}}
        else{const k=ez((t-.5-trip)/.35);c.position.set(0,mix(y,-1.9+e.n*.03,k),zEnd+.45-e.n*.13+.45*0);c.rotation.x=mix(Math.PI/2,-.62,k);if(k<1)all=false;else if(!e.hit){e.hit=true;r.onPocket?.(e,false)}}}
      if(all&&r.t>r.items.at(-1).start+2){r.phase=1;r.t=0;const o=r.after.map(k=>S.cards.find(c=>c.key===k));S.cards=o;o.forEach(c=>c.p0=c.position.clone())}}
    else{let all=true;S.cards.forEach((c,i)=>{const k=ez((r.t-i*.06)/.7),h=hop(i);c.position.set(0,mix(c.p0.y,h.y,k)+Math.sin(k*Math.PI)*2.4,mix(c.p0.z,h.z,k));c.rotation.x=mix(-.62,Math.PI/2,k);if(k<1)all=false});
      if(all){const cb=r.cb;S.run=null;cb?.()}}}

  /* ---------- stack: how tall is the pile (metres, rescaled to fit) ---------- */
  const stack=set('stack');
  { const f=new T.Mesh(new T.PlaneGeometry(200,200),wall.material);f.rotation.x=-Math.PI/2;f.receiveShadow=true;stack.add(f); }
  const lay=cvs(8,64);{const g=lay.getContext('2d');g.fillStyle='#ecd7a4';g.fillRect(0,0,8,64);for(let i=0;i<16;i++){g.fillStyle=i%3?'#d6bd84':'#c6ab70';g.fillRect(0,i*4,8,1.4)}}
  const layT=tex(lay,rn);layT.wrapS=layT.wrapT=T.RepeatWrapping;
  const pile=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({map:layT,roughness:.9}));pile.castShadow=true;stack.add(pile);
  const man=new T.Group(),mm=new T.MeshStandardMaterial({color:'#f5f7fa',roughness:.7});
  { const cap=(r,l,x,y,rz=0)=>{const m=new T.Mesh(new T.CapsuleGeometry(r,l,6,16),mm);m.position.set(x,y,0);m.rotation.z=rz;m.castShadow=true;man.add(m)};
    cap(.075,.68,-.09,.42);cap(.075,.68,.09,.42);cap(.15,.36,0,1.11);cap(.05,.5,-.205,1.1,-.1);cap(.05,.5,.205,1.1,.1);cap(.055,.1,0,1.46);
    const h=new T.Mesh(new T.SphereGeometry(.115,24,18),mm);h.position.y=1.585;h.castShadow=true;man.add(h);stack.add(man); }
  const hill=new T.Mesh((()=>{const g=new T.ConeGeometry(1.15,1,46,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>.49||y<-.49)continue;const a=Math.atan2(z,x),k=1+.16*Math.sin(a*5+y*4)+.09*Math.sin(a*11-y*9);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g})(),new T.MeshStandardMaterial({color:'#f5f7fa',roughness:1,flatShading:true}));hill.castShadow=true;stack.add(hill);
  const K={h:1,cur:1,ref:'man'};
  function setStack(m,ref){K.h=m;K.ref=ref;man.visible=ref==='man';hill.visible=ref==='hill'}
  function stepStack(dt){K.cur=Math.exp(T.MathUtils.damp(Math.log(K.cur),Math.log(K.h),5,dt));
    const refH=K.ref==='man'?1.7:1345,s=5/Math.max(K.cur,refH),h=Math.max(K.cur*s,.004),w=Math.max(.187*s,.05),d=Math.max(.083*s,.03);
    pile.scale.set(w,h,d);pile.position.set(-1.1,h/2,0);layT.repeat.set(1,Math.max(1,Math.min(h*10,60)));
    man.scale.setScalar(s);man.position.set(-1.1+w/2+.5*Math.max(s,.25)+.15,0,0);hill.scale.setScalar(1345*s);hill.position.set(1.3,1345*s/2,-1.6)}

  /* ---------- camera ---------- */
  const V={x:0,y:0,z:0,w:8,h:4,yaw:0,pitch:0,l:0,r:0,t:56,b:20},C={...V};let snap=true,edge=false;
  const orb={yaw:0,pitch:0,free:false,spin:false,drag:false};
  const view=({edge:e=false,...v})=>{edge=e;Object.assign(V,{l:0,r:0,t:56,b:20,x:0,y:0,z:0,yaw:0,pitch:0},v)};
  const proj=new T.Vector3();const toScreen=(x,y,z)=>{proj.set(x,y,z).project(cam);return[(proj.x+1)/2*W,(1-proj.y)/2*H]};
  let W=1,H=1;
  function size(){W=wrap.clientWidth||1;H=wrap.clientHeight||1;rn.setSize(W,H,false);cam.aspect=W/H}
  new ResizeObserver(size).observe(wrap);size();
  let cb=null,active='bench',tm=0;
  function show(n){if(n!==active||!sets[n].visible)snap=true;active=n;for(const k in sets)sets[k].visible=k===n;orb.yaw=orb.pitch=0;orb.free=orb.spin=false;
    if(n==='bench')light(-2.6,3.4,7,0,0,0,6);if(n==='reader')light(-2.5,7,4,0,0,0,4.5);if(n==='sorter')light(-9,18,4,0,-2,-12,19);if(n==='stack')light(-5,8,7,0,2,0,7)}
  function frame(dt){tm+=dt;
    if(snap){Object.assign(C,V);snap=false}else for(const k in V)C[k]=T.MathUtils.damp(C[k],V[k],6,dt);
    if(orb.spin&&!orb.drag)orb.yaw+=dt*.35;if(!orb.free&&!orb.drag){orb.yaw=T.MathUtils.damp(orb.yaw,0,6,dt);orb.pitch=T.MathUtils.damp(orb.pitch,0,6,dt)}
    const tan=2*Math.tan(cam.fov*Math.PI/360),D=Math.max(C.h*H/(Math.max(60,H-C.t-C.b)*tan),C.w*H/(Math.max(60,W-C.l-C.r)*tan));
    if(edge){const vis=D*tan*(W-C.l-C.r)/H,lim=Math.max(0,CARD.w/2-vis/2+.12);C.x=Math.max(-lim,Math.min(lim,C.x))}
    const y=C.yaw+orb.yaw,p=Math.max(-1.4,Math.min(1.5,C.pitch+orb.pitch));
    cam.position.set(C.x+D*Math.sin(y)*Math.cos(p),C.y+D*Math.sin(p),C.z+D*Math.cos(y)*Math.cos(p));cam.lookAt(C.x,C.y,C.z);
    cam.near=D*.05;cam.far=D+150;cam.setViewOffset(W,H,-(C.l-C.r)/2,-(C.t-C.b)/2,W,H);cam.updateMatrixWorld();
    wall.visible=!orb.free;
    if(active==='bench'){
      pinT=Math.max(0,pinT-dt*7);pins.forEach((q,i)=>q.position.z=.36-(pinMask>>i&1?Math.sin(pinT*Math.PI)*.2:0));
      const m=new T.Matrix4(),q=new T.Quaternion(),one=new T.Vector3(1,1,1);cs.forEach((k,i)=>{if(k.on){k.v.y-=9*dt;k.p.addScaledVector(k.v,dt);if(k.p.z<-1.05){k.p.z=-1.05;k.v.z*=-.3}k.r.x+=k.w.x*dt;k.r.y+=k.w.y*dt;k.r.z+=k.w.z*dt;if(k.p.y<-12)k.on=false}m.compose(k.p,q.setFromEuler(k.r),one);chips.setMatrixAt(i,m)});chips.instanceMatrix.needsUpdate=true;
      cursor.material.opacity=.3+.1*Math.sin(tm*4);
      fan.forEach(c=>{for(const a of['x','y','z'])c.position[a]=T.MathUtils.damp(c.position[a],c.to[a],6,dt);c.rotation.z=T.MathUtils.damp(c.rotation.z,c.to.rz,6,dt)});
    }
    if(active==='reader'){
      rcard.position.z=-1.375+.25*R.u;
      for(let c=0;c<80;c++)brushes.setColorAt(c,contact(R.cols[c],R.u)?cOn:cOff);brushes.instanceColor.needsUpdate=true;
      wheels.forEach((w,i)=>{w.rotation.x=-R.vals[i]*Math.PI/5-FACE;wires[i].material.color.copy(R.clutch[i]?cOn:cOff)});
    }
    if(active==='sorter')stepSort(dt);if(active==='stack')stepStack(dt);
    cb?.(dt);rn.render(sc,cam);
  }
  let last=0;function loop(t){requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;frame(dt)}requestAnimationFrame(loop);

  /* drag to turn, tap to pick a column */
  const ray=new T.Raycaster(),pt=new T.Vector2();let d0=null;const api={onTap:null};
  canvas.addEventListener('pointerdown',e=>{d0={x:e.clientX,y:e.clientY,a:orb.yaw,b:orb.pitch,m:0};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!d0)return;const dx=e.clientX-d0.x,dy=e.clientY-d0.y;d0.m=Math.max(d0.m,Math.hypot(dx,dy));if(d0.m<8)return;orb.drag=true;const lim=orb.free?9:.6;orb.yaw=Math.max(-lim,Math.min(lim,d0.a-dx*.008));orb.pitch=Math.max(-1.2,Math.min(1.2,d0.b+dy*.006));if(!orb.free)orb.pitch=Math.max(-.3,Math.min(.5,orb.pitch));if(orb.free)orb.yaw=d0.a-dx*.01});
  const up=e=>{if(d0&&d0.m<8&&e.type==='pointerup'&&active==='bench'){const r=canvas.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam);const h=ray.intersectObject(card.children[0])[0];if(h){const c=Math.round((h.point.x+CARD.w/2-CARD.col0)/CARD.pitch)+1;if(c>0&&c<81)api.onTap?.(c)}}d0=null;orb.drag=false};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);

  const ext={show,view,orb,card,cursor,station,chip,setFan,fanTo,clearFan,R,rcard,wheelsG,setSort,runSort,setStack,toScreen,pocketZ:pz,get W(){return W},get H(){return H},set onFrame(f){cb=f},redrawArt(){for(const k in arts)delete arts[k]},
    get sorting(){return !!S.run},cam,rn};
  Object.defineProperties(api,Object.getOwnPropertyDescriptors(ext));return api;
}
