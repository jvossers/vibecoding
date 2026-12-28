import {ROWS,bit,CODE,encode,decode,holesOf,say,punch,TIMES,timeOf,contact,addCycle,sortPass,binValue,BYTES_PER_CARD,PROGRAM,colX,rowY,CARD,POCKETS} from './card.js';
const $=s=>document.querySelector(s),el=(t,h='',c='')=>{const e=document.createElement(t);if(h)e.innerHTML=h;if(c)e.className=c;return e};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const pick=a=>a[Math.random()*a.length|0],shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------------- progress and sound ---------------- */
const KEY='punchcards-v1';let P={done:{},sound:true};try{P={...P,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P))}catch{}};
let AC;const wake=()=>{if(!P.sound)return;AC??=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()};
addEventListener('pointerdown',wake);addEventListener('keydown',wake);
function noise(f,len,vol,q=1){if(!AC||!P.sound)return;const n=AC.sampleRate*len|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;
  const s=AC.createBufferSource(),g=AC.createGain(),k=AC.createBiquadFilter();s.buffer=b;k.type='bandpass';k.frequency.value=f;k.Q.value=q;g.gain.value=vol;s.connect(k).connect(g).connect(AC.destination);s.start()}
const snd={punch:()=>{noise(1500,.05,1.1);noise(240,.07,1.4)},tick:()=>noise(3200,.02,.6),drop:()=>noise(700,.07,.7),step:()=>noise(2200,.02,.35)};
const sIcon=()=>{$('#snd').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/>${P.sound?'<path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;$('#snd').setAttribute('aria-pressed',P.sound)};
$('#snd').onclick=()=>{P.sound=!P.sound;save();sIcon();wake()};sIcon();

/* ---------------- 3D ---------------- */
let G=null;
try{await Promise.race([Promise.all(['700 20px Rokkitt','500 20px "IBM Plex Sans"','500 20px "IBM Plex Mono"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1500))]);
  G=(await import('./stage.js')).makeStage($('#gl'),$('#stage'))}
catch(e){console.error(e);$('#body').innerHTML='<h2>The 3D view couldn’t start</h2><p>This page needs WebGL and one download from jsDelivr. Check your connection, then reload.</p>';throw e}

/* ---------------- the bench card ---------------- */
const B={cols:punch(''),cur:1,edit:false,print:true,bands:null,follow:true,onchange:null};
const draw=()=>G.card.draw({cols:B.cols,print:B.print,bands:B.bands});
function follow(){const w=B.w||2.5;G.view({edge:!B.station,x:colX(B.cur)+(B.dx||0),y:B.y??.02,w,h:3.16,l:62,r:B.edit?58:8,t:58,b:B.b||12,yaw:B.yaw||0,pitch:B.pitch||0})}
function bench(o={}){G.show('bench');G.clearFan();G.card.visible=true;Object.assign(B,{cols:punch(''),cur:1,edit:false,print:true,bands:null,strip:false,onchange:null,w:2.5,dx:0,y:.02,b:12,yaw:0,pitch:0,cursor:true,station:false},o);
  $('#strip').hidden=!B.strip&&!B.edit;$('#nav').hidden=!B.edit;$('#strip').style.pointerEvents=B.edit?'':'none';
  G.cursor.visible=B.cursor;G.station.visible=B.station;draw();if(o.view)G.view(o.view);else follow();cursor()}
function cursor(){G.cursor.position.x=G.station.position.x=colX(B.cur);$('#cn').innerHTML=`<small>column</small>${B.cur}`;
  [...$('#strip').children].forEach((b,i)=>{b.setAttribute('aria-pressed',!!(B.cols[B.cur-1]>>i&1))})}
function go(c){B.cur=Math.max(1,Math.min(80,c));cursor();follow()}
ROWS.forEach((r,i)=>{const b=el('button',r);b.setAttribute('aria-label','Row '+r);b.onclick=()=>{if(!B.edit)return;const c=B.cur,had=B.cols[c-1]>>i&1;B.cols[c-1]^=1<<i;if(had)snd.step();else{snd.punch();G.chip(c,1<<i)}draw();cursor();B.onchange?.(c)};$('#strip').append(b)});
$('#cl').onclick=()=>{snd.step();go(B.cur-1)};$('#cr').onclick=()=>{snd.step();go(B.cur+1)};
G.onTap=c=>{if(B.edit){snd.step();go(c)}};
const fly=(cols)=>{B.cols=cols;draw();cursor()};

/* ---------------- floating labels ---------------- */
let labels=[];
function setLabels(list){$('#labels').innerHTML='';labels=list.map(l=>{const s=el('span',l.text);$('#labels').append(s);return{...l,s}})}
let tickers=[];
G.onFrame=dt=>{tickers.forEach(f=>f(dt));
  if(!$('#strip').hidden){const a=G.toScreen(colX(B.cur),rowY(0),0)[1],z=G.toScreen(colX(B.cur),rowY(11),0)[1],h=(z-a)/11;[...$('#strip').children].forEach((b,i)=>{b.style.top=a+h*(i-.5)+'px';b.style.height=h+'px'})}
  labels.forEach(l=>{const[x,y]=G.toScreen(...l.at());l.s.style.left=x+'px';l.s.style.top=y+'px';if(l.hot)l.s.classList.toggle('hot',l.hot())})};
const cap=t=>{$('#cap').innerHTML=t?`<span>${t}</span>`:''};

/* ---------------- step helpers. c = {body, done(msg), msg(text,kind)} ---------------- */
function quiz(c,q,opts,right,why,one){c.add(el('p',q,'goal'));const o=el('div','',one?'opts one':'opts');let solved=false;
  opts.forEach((t,i)=>{const b=el('button',t);b.onclick=()=>{if(solved)return;if(i===right){solved=true;b.className='yes';c.done(why)}else{b.className='no';c.msg('Not that one. Try again.','bad')}};o.append(b)});c.add(o)}
function punchTask(c,text,{at=1,hint=true,done='',show=ch=>say(encode(ch))}={}){
  const w=el('div','','word'),want=[...text].map(encode);text.split('').forEach(t=>w.append(el('i',t===' '?'&nbsp;':t)));c.add(w);
  const upd=()=>{let left=-1;want.forEach((m,i)=>{const ok=B.cols[at-1+i]===m;w.children[i].className=ok?'ok':B.cur===at+i?'at':'';if(!ok&&left<0)left=i});
    if(left<0){c.done(done);return}
    const i=B.cur-at,m=B.cols[B.cur-1];if(i<0||i>=text.length){c.msg(`Go to column ${at+left}.`);return}
    const extra=m&~want[i];if(extra)c.msg(`Row ${holesOf(extra)[0]} isn’t part of ${text[i]}. Tap it again to patch the hole.`,'bad');
    else c.msg(hint?`Column ${B.cur}: ${text[i]} needs ${show(text[i])}.`:'')};
  B.onchange=col=>{const i=col-at;if(i>=0&&i<want.length&&B.cols[col-1]===want[i]){const n=want.findIndex((m,k)=>B.cols[at-1+k]!==m);if(n>=0){upd();setTimeout(()=>{if(B.cur===col){go(at+n);upd()}},260);return}}upd()};
  const nav=()=>upd();$('#cl').addEventListener('click',nav);$('#cr').addEventListener('click',nav);c.off(()=>{$('#cl').removeEventListener('click',nav);$('#cr').removeEventListener('click',nav)});
  G.onTap=k=>{snd.step();go(k);upd()};c.off(()=>{G.onTap=k=>{if(B.edit){snd.step();go(k)}}});
  upd();
}
/* read characters off a card with no print line, n in a row */
function decodeDrill(c,make,n,help){let k=0;const pr=el('p','','goal'),o=el('div','','opts');c.add(pr,o);
  const next=()=>{const{ans,opts}=make();bench({cols:punch(ans,1),print:false,strip:true,cur:1,cursor:ans.length===1});pr.textContent=`Card ${k+1} of ${n}. What does it say?`;o.innerHTML='';let ok=false;
    shuffle([ans,...opts]).forEach(t=>{const b=el('button',t);b.onclick=()=>{if(ok)return;if(t===ans){ok=true;b.className='yes';snd.punch();B.print=true;draw();k++;if(k<n){c.msg('Right.','good');setTimeout(()=>{if(c.alive){c.msg('');next()}},900)}else c.done('All read correctly, with nothing printed on the card.')}
      else{b.className='no';const i=[...ans].findIndex((x,j)=>x!==t[j]);go(i+1);G.cursor.visible=true;c.msg(`Look at column ${i+1}: ${say(encode(ans[i]))}.`,'bad')}};o.append(b)})};next()}
const near=(w,pool)=>{const s=new Set();while(s.size<3){const a=[...w],i=Math.random()*a.length|0;a[i]=pick(pool.filter(x=>x!==w[i]));if(a.join('')!==w)s.add(a.join(''))}return{ans:w,opts:[...s]}};

/* ---------------- reader helpers ---------------- */
const RD={at:39};
function reader(num,wheels){G.show('reader');$('#strip').hidden=$('#nav').hidden=true;G.R.cols=punch(num,RD.at);G.rcard.draw({cols:G.R.cols});G.rcard.visible=true;G.wheelsG.visible=wheels;G.R.u=-3;G.R.clutch=[0,0,0];
  G.view(wheels?{y:.8,z:.1,w:2.5,h:3.5,pitch:.55,yaw:-.12,b:36}:{y:.12,z:-.1,w:1.9,h:1.55,pitch:.72,yaw:-.3,b:40})}
let lastHit='';
function setU(u){G.R.u=u;const h=G.R.cols.map((m,i)=>contact(m,u)?i:-1).filter(i=>i>=0).join();if(h&&h!==lastHit)snd.tick();lastHit=h;const i=Math.round(u);cap(i>=0&&i<12?`Row <b>${TIMES[i]}</b> is under the brushes`:u<0?'Card approaching, 9 edge first':'Card has passed')}
function pulseChart(num,known=true){const X=u=>42+(u+.5)*23.5,n=num.length;let s=`<svg class="chart" viewBox="0 0 330 ${n*30+22}" role="img" aria-label="Pulses from each brush over time">`;
  TIMES.forEach((t,i)=>{s+=`<text x="${X(i)}" y="${n*30+16}" text-anchor="middle">${t}</text><path d="M${X(i)} 4V${n*30}" stroke="#d5dce6"/>`});
  [...num].forEach((d,r)=>{const y=r*30+26,a=X(timeOf(d)-.25),b=X(timeOf(d)+.25);s+=`<text x="0" y="${y-3}">col ${known?RD.at+r:r+1}</text><path d="M42 ${y}H${a}V${y-17}H${b}V${y}H326" fill="none" stroke="#12243f" stroke-width="2"/>`});
  s+=`<path class="ph" d="M0 2V${n*30}" stroke="#c93a1e" stroke-width="2" visibility="hidden"/></svg>`;const e=el('div',s);e.at=u=>{const p=e.querySelector('.ph');p.setAttribute('visibility',u>-.8&&u<12?'visible':'hidden');p.setAttribute('transform',`translate(${X(u)})`)};return e}

/* ---------------- sorter helpers ---------------- */
const numDeck=a=>a.map(n=>({label:String(n).padStart(2,'0'),cols:punch(String(n).padStart(2,'0'))}));
const letDeck=a=>a.map(n=>({label:n,cols:punch(n)}));
function sorter(c,keys,opts){ // opts: buttons [{t,col,zone}], onpass(deck,passes)
  G.show('sorter');$('#strip').hidden=$('#nav').hidden=true;G.view({y:-1.4,z:-12.2,w:9.4,h:21,pitch:.78,l:34,r:4,t:50,b:26});
  let deck=keys,passes=0;G.setSort(deck);const names=POCKETS;
  setLabels(names.map((n,j)=>({text:n==='R'?'Reject':n,at:()=>[-4.3,-1.7,G.pocketZ(j)-.1],hot:()=>hot===n})));let hot=null;
  const w=el('div','','word'),bs=el('div','','row');c.add(w,bs);const list=()=>{w.innerHTML=deck.map(k=>`<i>${k.label}</i>`).join('')};list();cap('Cards feed in from this end');
  if(opts.auto){bs.remove();let k=0,wait=1.2;c.tick(dt=>{if(G.sorting||(wait-=dt)>0)return;const n=opts.auto.length;if(k===n){k=0;deck=keys;G.setSort(deck);list();cap('');wait=1.2;return}
    const col=opts.auto[k],r=sortPass(deck,col);G.runSort(r.route,r.deck,()=>{if(!c.alive)return;deck=r.deck;hot=null;list();k++;wait=2;cap(col===2?'Units done':'Tens done: sorted')},(e,read)=>{if(read)hot=names[e.j]})});return}
  const btns=opts.buttons.map(o=>{const b=el('button',o.t,'cta alt');b.onclick=()=>{if(G.sorting)return;btns.forEach(x=>x.disabled=true);c.msg('');const r=sortPass(deck,o.col,o.zone);
      G.runSort(r.route,r.deck,()=>{if(!c.alive)return;deck=r.deck;passes++;hot=null;list();cap(`Pass ${passes} done. Pockets stacked back in order.`);btns.forEach(x=>x.disabled=false);opts.onpass(deck,passes,o)},(e,read)=>{if(read){snd.tick();hot=names[e.j];cap(`${e.c.key.label}: ${hot==='R'?'no hole sensed, reject':'hole at '+hot+', pocket '+hot}`)}else snd.drop()})};bs.append(b);return b});
  if(opts.reset){const b=el('button','Shuffle','cta alt');b.onclick=()=>{if(G.sorting)return;deck=keys;passes=0;G.setSort(deck);list();c.msg('');cap('')};bs.append(b);btns.push(b)}
}
const sorted=d=>d.every((k,i)=>!i||d[i-1].label<=k.label);

/* ---------------- on-screen keypunch keys ---------------- */
function keyboard(c,press){const kb=el('div','','kb'),rows=['1234567890','QWERTYUIOP','ASDFGHJKL.','ZXCVBNM,-/','&*=()$+#'];
  rows.forEach((r,i)=>{const d=el('div');[...r].forEach(k=>{const b=el('button',esc(k));b.onclick=()=>press(k);d.append(b)});if(i===4){const b=el('button','space','w');b.onclick=()=>press(' ');d.append(b)}kb.append(d)});c.add(kb);
  const f=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('button')&&e.key===' ')return;if(e.key==='Backspace'){press('BACK');return}if(e.key.length===1&&encode(e.key)!==null){e.preventDefault();press(e.key.toUpperCase())}};addEventListener('keydown',f);c.off(()=>removeEventListener('keydown',f))}
const PUNCHVIEW={strip:false,station:true,w:2.5,yaw:-.62,pitch:.1,dx:-.45,b:40};
function strike(ch){const c=B.cur;if(c>80||B.full)return false;const m=encode(ch);B.cols[c-1]=m;draw();if(m){G.chip(c,m);snd.punch()}else snd.step();if(c===80){B.full=true}else go(c+1);cap(`Column ${c}: <b>${ch===' '?'space':esc(ch)}</b> = ${say(m)}`);return true}

const FIELDS={label:[1,5,'#ff7a4d66'],cont:[6,6,'#1c6b4588'],stmt:[7,72,'#ffffff00'],seq:[73,80,'#3b82d666']};
const bandsOf=()=>Object.values(FIELDS).filter(f=>!f[2].endsWith('00'));

/* ================================================================ lessons */
const zoneTable=`<table class="z"><tr><th></th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th><th>9</th></tr>
<tr><th>12</th>${[...'ABCDEFGHI'].map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>11</th>${[...'JKLMNOPQR'].map(x=>`<td>${x}</td>`).join('')}</tr><tr><th>0</th>${[...'/STUVWXYZ'].map(x=>`<td>${x}</td>`).join('')}</tr></table>`;
const LESSONS=[
{id:'card',t:'The card',s:'What it is, and where the holes can go',steps:[
 c=>{bench({cols:punch('THIS CARD STORES EIGHTY CHARACTERS OR FEWER'),cursor:false,view:{w:7.9,h:3.6,b:40}});G.orb.free=true;G.orb.spin=true;G.orb.yaw=-.5;cap('Drag to turn it');
  c.h('Paper that remembers');c.p('This is stiff paper, 7⅜ by 3¼ inches and seven thousandths of an inch thick.');c.p('At each position there is either a hole or no hole. That is all a machine needs to store data: two states it can tell apart.');c.done()},
 c=>{bench({cols:punch('A1'),strip:true,cur:1,w:2.6});c.h('80 columns, 12 rows');c.p('A column runs top to bottom and holds <b>one character</b>. The highlighted strip is column 1.');c.p('Rows have an odd order. From the top: <b>12, 11, 0, 1, 2</b> and so on down to <b>9</b>. Rows 12 and 11 have no printed numbers, so you have to know they are there.');
  quiz(c,'How many hole positions are on one card?',['80','92','960','1,024'],2,'80 × 12 = 960.')},
 c=>{bench({edit:true,cur:1});c.h('Punch some holes');c.p('The row keys are on the left and the arrows change column. Punch these three positions.');
  const T=[['3',1],['7',2],['12',3]],w=el('div','','word');T.forEach(([r,k])=>w.append(el('i',`row ${r}, col ${k}`)));c.add(w);
  const f=()=>{let n=0;T.forEach(([r,k],i)=>{const ok=!!(B.cols[k-1]&bit(r));w.children[i].className=ok?'ok':'';n+=ok});if(n===3)c.done('Look behind the card. Light falls through the holes, and that’s the idea every reader is built on.')};B.onchange=f}
]},
{id:'numbers',t:'Numbers',s:'One hole per digit',steps:[
 c=>{bench({edit:true,cur:1});c.h('A digit is one hole');c.p('To store a 7, punch row 7. Now store the year IBM introduced this 80-column card.');punchTask(c,'1928',{done:'Four digits, four columns, four holes.',show:d=>`row ${d}`})},
 c=>{bench({cols:punch('70 7'),strip:true,cur:3});c.h('Zero is not blank');c.p('This card has a zero in column 2 and nothing in column 3. To a person they might mean the same thing. To the machine they differ.');
  quiz(c,'What is in a column that stores 0?',['No holes','A hole in row 0','A hole in every row'],1,'A blank column means nothing was entered. Zero is a real value with its own hole.',true)},
 c=>{const cols=punch('0004219750630');bench({cols,strip:true,cur:3,bands:[[1,5,'#ff7a4d55'],[6,9,'#3b82d655'],[10,13,'#1c6b4555']],cursor:false,w:2.2});c.h('Columns become fields');c.p('A card has no commas or labels. People agree that columns 1–5 are, say, a customer number, 6–9 a year and 10–13 an amount.');c.p('Numbers are lined up on the right and padded with zeros, so the units digit is always in the same column.');
  quiz(c,'What amount is in the green field, columns 10–13?',['63','630','6300','1975'],1,'0630, so 630. Nothing on the card says so: the layout does.')},
 c=>{c.h('Read the holes');c.p('The printing is switched off. Many punches never printed anything, so operators learned to do this.');decodeDrill(c,()=>near(String(1000+Math.random()*9000|0),[...'0123456789']),3)}
]},
{id:'reading',t:'Reading by electricity',s:'A brush, a roller and a hole',steps:[
 c=>{reader('407',false);c.h('A hole closes a circuit');c.p('Paper is an insulator. A wire brush presses on the card above a metal roller. Where there is a hole, the brush touches metal and current flows.');c.p('There is one brush per column, so all 80 columns are read at once, one row at a time.');
  let t=0;c.tick(dt=>{t=(t+dt*2.4)%18;setU(t-3)});c.add(el('p','Shown face up so you can see the print. The IBM 1402 reader took cards face down, 9 edge first.','note'));c.done()},
 c=>{reader('407',false);c.h('Position becomes time');c.p('Row 9 reaches the brushes first, row 12 last. So a pulse’s <b>timing</b> tells you the digit. Slide the card until the <b>4</b> fires.');
  const ch=pulseChart('407');const r=el('input');r.type='range';r.min=-2;r.max=13;r.step=.05;r.value=-2;r.setAttribute('aria-label','Card position');setU(-2);r.oninput=()=>{setU(+r.value);ch.at(+r.value);if(contact(bit(4),+r.value))c.done('That pulse arrived at time 4, so column 39 holds a 4.')};c.add(ch,r)},
 c=>{reader('000',false);G.rcard.visible=false;cap('The card has already gone through');c.h('Only the pulses');c.p('You can’t see this card. Read it from the pulses alone, the way the machine does.');
  let k=0;const box=el('div');c.add(box);const nx=()=>{const n=String(100+Math.random()*900|0),q=near(n,[...'0123456789']);box.innerHTML='';box.append(pulseChart(n,false));const o=el('div','','opts');o.style.marginTop='8px';let ok=false;shuffle([n,...q.opts]).forEach(v=>{const b=el('button',v);b.onclick=()=>{if(ok)return;if(v===n){ok=true;b.className='yes';snd.tick();if(++k<2){c.msg('Right. One more.','good');setTimeout(()=>{if(c.alive){c.msg('');nx()}},900)}else c.done('You just did a card reader’s job.')}else{b.className='no';c.msg('Follow each pulse down to its row number.','bad')}};o.append(b)});box.append(o)};nx()},
 c=>{reader('813',false);let t=0;c.tick(dt=>{t=(t+dt*9)%16;setU(t-2)});c.h('How fast?');c.p('The IBM 1402 of 1959 read up to 800 cards a minute. That is one card every 75 milliseconds.');c.p('It read every card at two stations and compared the hole counts, so a dirty brush was caught rather than believed.');
  quiz(c,'With 80 characters per card, roughly how many characters a second?',['107','1,070','10,700','64,000'],1,'800 × 80 ÷ 60 ≈ 1,067 characters a second.')}
]},
{id:'adding',t:'Adding without a computer',s:'Turning pulses into sums',steps:[
 c=>{reader('253',true);G.R.vals=[0,0,0];c.h('A wheel for each column');c.p('A pulse clutches a counter wheel to a turning shaft. Every wheel is released together at time 0.');c.p('So a 5 starts the wheel at time 5, and it turns 5 places before time 0. The arithmetic is done by timing.');
  adder(c,[253],()=>c.done('0 + 253 = 253. The 5 began turning before the 3, but all wheels stopped together.'))},
 c=>{reader('164',true);G.R.vals=[2,5,3];c.h('Carrying');c.p('Next card: <b>164</b>, on top of <b>253</b>. When a wheel passes 9 it sets a carry, which moves its neighbour one more place after time 0.');c.p('Watch the middle wheel.');
  adder(c,[164],()=>c.done('5 + 6 = 11: the tens wheel shows 1 and carries into the hundreds. The total is 417.'),253)},
 c=>{reader('305',true);G.R.vals=[4,1,7];c.h('Predict it');c.p('The wheels read <b>417</b>. The next card is <b>305</b>.');
  quiz(c,'What will the units wheel show, and does it carry?',['2, with a carry','2, no carry','5, no carry','12'],0,'7 + 5 = 12: show 2, carry 1. Total 722.');c.p('Herman Hollerith’s machines for the 1890 US census worked on a simpler version: pins dipped through holes into mercury, and each contact moved a dial on by one. They counted. Adding whole numbers came later.','note');
  const d=c.done;c.done=m=>{d(m);feed(c,417,305)}}
]},
{id:'letters',t:'Letters',s:'Two holes: a zone and a digit',steps:[
 c=>{bench({cols:punch('AJS'),strip:true,cur:1});c.h('26 letters, 12 rows');c.p('One hole can’t cover the alphabet. So a letter gets two: a <b>zone</b> hole in row 12, 11 or 0, plus a <b>digit</b> hole.');c.html(zoneTable);c.p('A is 12-1. J is 11-1. S is 0-2. The 0-1 slot went to the slash.');
  let i=0,t=0;c.tick(dt=>{t+=dt;if(t>1.6){t=0;i=(i+1)%3;go(i+1);cap(`${'AJS'[i]} = ${say(encode('AJS'[i]))}`)}});cap('A = 12-1');c.done()},
 c=>{bench({edit:true,cur:1});c.h('Punch a word');c.html(zoneTable);punchTask(c,'JOB',{done:'A “job” was the deck you handed in to be run.'})},
 c=>{bench({edit:true,cur:1});c.h('Now without the answer');c.html(zoneTable);punchTask(c,'STAX',{hint:false,done:'Four letters, eight holes.'})},
 c=>{c.h('Read some words');c.html(zoneTable);const W=['CARD','DECK','PUNCH','BRUSH','LOOM','DATA','RELAY','TAPE','COBOL','SORT'];let u=shuffle(W);decodeDrill(c,()=>near(u.pop(),[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']),3)}
]},
{id:'keypunch',t:'The keypunch',s:'Typing in cardboard',steps:[
 c=>{bench({...PUNCHVIEW});B.full=false;c.h('Punch a line');c.p('A keypunch cuts every hole in a column with one stroke, then moves on. Type 8 characters or more, with a symbol.');let n=0,sy=false;
  keyboard(c,k=>{if(k==='BACK'){c.msg('No backspace. A hole can’t be un-cut.','bad');return}if(!strike(k)){c.msg('Column 80. This card is full.','bad');return}n++;if(!/[A-Z0-9 ]/.test(k))sy=true;if(n>=8&&sy)c.done('Most symbols take three holes, like the full stop: 12-8-3. This is the IBM 029 code.');else if(sy)c.msg(`${8-n} more to go.`);else if(n>=8)c.msg('Now a symbol, such as a full stop.')})},
 c=>{const bad='HELLO WOLRD',good='HELLO WORLD';bench({...PUNCHVIEW,cols:punch('')});B.full=false;c.h('Fixing a typo');c.p('You can’t mend a card, so you make a new one. The <b>DUP</b> key copies the old card column by column up to the mistake.');
  const w=el('div','','list');const upd=()=>{const g=B.cols.slice(0,11).map((m,i)=>i<n?decode(m):'.').join('');w.innerHTML=`old card  HELLO WO<em>LR</em>D\nnew card  ${g}`};let n=0;c.add(w);upd();
  const r=el('div','','row');[['DUP',null],['R','R'],['L','L'],['New card','new']].forEach(([t,k])=>{const b=el('button',t,'cta alt');b.onclick=()=>{if(k==='new'){n=0;B.cols=punch('');draw();go(1);upd();c.msg('');return}if(n>=11)return;strike(k||bad[n]);n++;upd();const s=B.cols.slice(0,n).map(decode).join('');
    if(s===good)c.done('Eight copied, two retyped, one copied. The old card goes in the bin.');else if(!good.startsWith(s))c.msg('That spoils this card too. Take a new one.','bad')};r.append(b)});c.add(r);c.p('On the real machine you held DUP down and it ran along the card. Here it does one column per tap.','note')}
]},
{id:'sorting',t:'The sorter',s:'Order from 13 pockets',steps:[
 c=>{c.h('One column at a time');c.p('A sorter has a single brush, set over one column. The hole it finds picks the pocket. Sort this deck by its units digit.');
  sorter(c,numDeck([42,17,93,8,45,12,97,40]),{buttons:[{t:'Sort on units',col:2}],onpass:()=>c.done('The deck is in order of its last digit only. Notice 42 is still ahead of 12, and 17 ahead of 97: ties keep their order.')});
  c.p('Slowed down and simplified. An IBM 82 did 650 cards a minute.','note')},
 c=>{c.h('Sort the whole number');c.p('Get the deck from smallest to largest. You choose the column for each pass.');
  sorter(c,numDeck([42,17,93,8,45,12,97,40]),{reset:true,buttons:[{t:'Units',col:2},{t:'Tens',col:1}],onpass:(d,n,o)=>{if(sorted(d))c.done(n===2?'Two digits, two passes. Units first, tens last.':`Sorted, in ${n} passes. Two is enough: units, then tens.`);else c.msg(o.col===1?'Tens are in order, but the units inside each ten aren’t.':'The units are in order. That pass broke up any tens order you had.')}})},
 c=>{c.h('Why units first?');c.p('Each pass keeps the order of cards that tie. So when the tens pass runs last, 42 and 45 tie, and they stay in the units order you already gave them.');c.p('Computer scientists call this a <b>least-significant-digit radix sort</b>. Operators did it by hand with trays of cards.');
  sorter(c,numDeck([31,30,12,11]),{auto:[2,1]});
  quiz(c,'You have 1,000 cards, keyed by a 5-digit number. How many passes?',['5','10','1,000','About 10,000'],0,'One pass per digit, however many cards. Each pass handles the whole deck once.')},
 c=>{c.h('Letters need two');c.p('A letter has two holes, so sort on its digit, then its zone. A switch makes the sorter ignore rows 1–9 so only the zone counts. Put these in order.');
  sorter(c,letDeck([...'KSCATLBZ']),{reset:true,buttons:[{t:'Digit',col:1},{t:'Zone',col:1,zone:true}],onpass:(d,n,o)=>{if(sorted(d))c.done('12 is A–I, 11 is J–R, 0 is S–Z. A 6-letter name takes 12 passes.');else c.msg(o.zone?'Zones are together, but the letters inside each zone are mixed.':'Digits are grouped. Which pass is left?')}})}
]},
{id:'program',t:'A program is a deck',s:'And what to do when you drop it',steps:[
 c=>{bench({cols:punch(PROGRAM[3]),bands:bandsOf(),cursor:false,view:{w:7.8,h:3.5,b:44}});c.h('One card, one line');c.p('This is a line of FORTRAN. The compiler knows what each part means from its columns. Tap a field.');
  const F=[['Label','label','Columns 1–5. A number other lines can refer to: here, 10.',3],['Continue','cont','Column 6. Any character except 0 or blank means “this carries on from the last card”. Here it’s blank.',6],['Statement','stmt','Columns 7–72. The code itself: ISUM = ISUM + I.',16],['Sequence','seq','Columns 73–80. The compiler ignores these. They are for people.',76]];
  const seen=new Set(),o=el('div','','opts');F.forEach(([t,k,txt,at])=>{const b=el('button',t);b.onclick=()=>{seen.add(k);[...o.children].forEach(x=>x.className='');b.className='yes';B.w=k==='stmt'?2.3:1.6;const w=B.w;G.view({x:Math.max(-3.69+w/2,Math.min(3.69-w/2,colX(at))),y:.5,w,h:2.3,b:40});cap(`Columns ${FIELDS[k][0]}–${FIELDS[k][1]}`.replace('6–6','6'));c.msg(txt);if(seen.size===4)c.done(txt+' You’ll see why next.')};o.append(b)});c.add(o)},
 c=>{bench({cursor:false,view:{y:-.05,z:-.6,w:7.9,h:6.9,b:16}});G.card.visible=false;G.setFan(PROGRAM.map(l=>punch(l)));let order=PROGRAM.map((_,i)=>i),dropped=false;c.h('Eight cards that add 1 to 100');c.p('Run in order, this prints 5050. Out of order, it is scrap. So, naturally, drop it.');
  const l=el('div','','list'),show=()=>{l.innerHTML=order.map(i=>`${esc(PROGRAM[i].slice(0,34).trimEnd().padEnd(34))} ${dropped===true?'<em>':''}${PROGRAM[i].slice(72)}${dropped===true?'</em>':''}`).join('\n')};show();c.add(l);const r=el('div','','row');c.add(r);
  const drop=el('button','Drop the deck','cta');drop.onclick=()=>{dropped=true;snd.drop();setTimeout(snd.drop,120);setTimeout(snd.drop,210);do order=shuffle(order);while(order.every((x,i)=>x===i)||order[0]===0);G.fanTo(order,true);show();r.innerHTML='';c.msg('Which column should the sorter read to rescue it?');
    [5,12,79].forEach(k=>{const b=el('button','Col '+k,'cta alt');b.onclick=()=>{const deck=order.map(i=>({i,cols:punch(PROGRAM[i])}));order=sortPass(deck,k).deck.map(x=>x.i);G.fanTo(order);show();snd.drop();if(order.every((x,i)=>x===i)){dropped=false;show();r.innerHTML='';c.done('One pass on column 79 is enough: it’s the only digit that changes from SUM00010 to SUM00080.')}else c.msg(k===5?'Column 5 only has a few labels in it. Still scrap.':'That column holds program text, not order.','bad')};r.append(b)})};r.append(drop)},
 c=>{bench({cursor:false,view:{y:-.05,z:-.6,w:7.9,h:6.9,b:16}});G.card.visible=false;G.setFan(PROGRAM.map(l=>punch(l)));c.h('Room to grow');c.p('The cards are numbered 10, 20, 30 rather than 1, 2, 3.');quiz(c,'Why leave gaps?',['To save holes','So a new card can go between two others','The reader skips nine cards'],1,'A new line between 30 and 40 becomes 35. No other card has to be repunched.',true);
  c.p('The 80-column line outlived the card. Many terminals were 80 characters wide, and plenty of coding style guides still stop there.','note')}
]},
{id:'binary',t:'All 960 bits',s:'Binary, lace cards and a very tall pile',steps:[
 c=>{bench({edit:true,cur:1,print:false});c.h('A column is 12 bits');c.p('Forget characters. Treat each row as a power of two, with row 9 worth 1 and row 12 worth 2,048.');const v=el('div','','big');c.add(v);const goals=[5,1000];let k=0;
  const f=()=>{const m=B.cols[B.cur-1],n=binValue(m),parts=ROWS.map((_,i)=>m>>i&1?2**(11-i):0).filter(Boolean);v.textContent=n.toLocaleString('en-GB');if(k<2&&n===goals[k]){k++;if(k===2){c.done('1000 = 512 + 256 + 128 + 64 + 32 + 8. Computers stored compiled programs on cards this way.');return}}
    c.msg(`Make ${goals[Math.min(k,1)].toLocaleString('en-GB')}.${parts.length?' Now: '+parts.join(' + '):' Row 8 is worth 2, row 7 is worth 4.'}`)};B.onchange=f;const nv=()=>f();['#cl','#cr'].forEach(s=>{$(s).addEventListener('click',nv);c.off(()=>$(s).removeEventListener('click',nv))});G.onTap=k2=>{go(k2);f()};c.off(()=>{G.onTap=k3=>{if(B.edit)go(k3)}});f()},
 c=>{const r=new Uint32Array(80);crypto.getRandomValues(r);bench({cols:[...r].map(x=>x&4095),print:false,cursor:false,view:{w:7.8,h:3.5,b:20}});c.h('Characters waste space');c.p(`A character code uses one, two or three holes from a small set of patterns. Used as raw binary, a card holds far more.`);
  quiz(c,'How many 8-bit bytes fit in 960 bits?',['80','96','120','960'],2,'960 ÷ 8 = 120 bytes, half as much again as 80 characters.')},
 c=>{bench({cols:punch(''),print:false,cursor:false,view:{w:7.8,h:3.5,b:20}});G.orb.free=false;c.h('The lace card');c.p('If every bit is a 1, every position is a hole. Operators called this a lace card.');const b=el('button','Punch all 960','cta alt');const row=el('div','','row');row.append(b);c.add(row);
  b.onclick=()=>{b.disabled=true;let i=0,t=0;c.tick(dt=>{t+=dt;while(t>.025&&i<80){t-=.025;B.cols[i]=4095;if(i%3===0){G.chip(i+1,0b100100100100>>(i%2));snd.punch()}i++;draw();if(i===80)c.done('Too much hole, not enough card. It bends, tears and jams the reader, so it was mostly a prank.')}})}},
 c=>{const IT=[['A novel','500 KB of text',5e5,'man'],['A photo','3 MB',3e6,'man'],['A song','8 MB',8e6,'man'],['A film','2 GB',2e9,'hill']];G.show('stack');$('#strip').hidden=$('#nav').hidden=true;G.view({x:.35,y:2.5,w:5.4,h:5.3,pitch:.12,yaw:.25,t:60,b:44});
  c.h('Your phone, in cards');c.p('At 120 bytes a card and 0.007 inches each, how high is the pile?');const o=el('div','','opts'),r=el('p');const seen=new Set();
  const sel=i=>{const[t,sz,b,ref]=IT[i],n=Math.ceil(b/BYTES_PER_CARD),m=n*.007*.0254,mins=n/800;[...o.children].forEach((x,k)=>x.className=k===i?'yes':'');G.setStack(m,ref);
    r.innerHTML=`<b>${n.toLocaleString('en-GB')} cards</b>, a pile ${m<1?Math.round(m*100)+' cm':m<1000?m.toFixed(1)+' m':(m/1000).toFixed(1)+' km'} high. Reading it at 800 a minute takes ${mins<60?Math.round(mins)+' minutes':mins<1440?(mins/60).toFixed(1)+' hours':(mins/1440).toFixed(1)+' days'}.`;cap(ref==='man'?'Figure is 1.7 m tall':'Mountain is Ben Nevis, 1,345 m. Pile drawn wider than scale.');seen.add(i);if(seen.size>=3)c.done('')};
  IT.forEach((x,i)=>{const b=el('button',`${x[0]}, ${x[1]}`);b.onclick=()=>{snd.step();sel(i)};o.append(b)});c.add(o,r);sel(0)}
]},
];
const FREE={id:'free',t:'Free punch',s:'Punch any message and save the card as a picture',steps:[
 c=>{bench({...PUNCHVIEW});B.full=false;c.h('Free punch');keyboard(c,k=>{if(k==='BACK'){c.msg('No backspace. Take a new card instead.','bad');return}if(!strike(k))c.msg('This card is full.','bad')});
  const r=el('div','','row'),a=el('button','New card','cta alt'),b=el('button','Whole card','cta alt'),s=el('button','Save','cta alt');let whole=false;
  a.onclick=()=>{B.cols=punch('');B.full=false;draw();go(1);cap('')};
  b.onclick=()=>{whole=!whole;b.textContent=whole?'Punch':'Whole card';G.station.visible=!whole;G.cursor.visible=!whole;if(whole)G.view({w:7.9,h:3.6,b:20});else follow()};
  s.onclick=()=>{const k=G.card.canvas,o=document.createElement('canvas');o.width=k.width+160;o.height=k.height+160;const g=o.getContext('2d');g.fillStyle='#1c57a5';g.fillRect(0,0,o.width,o.height);g.drawImage(k,80,80);
    o.toBlob(async bl=>{const f=new File([bl],'punch-card.png',{type:'image/png'});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}const l=el('a');l.href=URL.createObjectURL(bl);l.download='punch-card.png';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),5000)})};
  r.append(a,b,s);c.add(r)}
]};

function feed(c,from,add,cb){const y=addCycle(from,add);G.R.cols=punch(String(add).padStart(3,'0'),RD.at);G.rcard.draw({cols:G.R.cols});let u=-3,on=true;const s0=[0,0,0];
  c.tick(dt=>{if(!on)return;u+=dt*2.6;setU(u);G.R.vals=y.at(u);G.R.clutch=y.d.map(d=>u>=9-d&&u<9&&d>0);G.R.vals.forEach((v,i)=>{const f=Math.floor(v+1e-6);if(f!==s0[i]){s0[i]=f;if(u>0)snd.step()}});if(u>=9.9&&u<11.6&&y.carry.some(Boolean))cap('Carries applied');if(u>14){on=false;G.R.vals=String(y.total).padStart(3,'0').split('').map(Number);cap(`Total <b>${y.total}</b>`);cb?.()}})}
function adder(c,cards,end,from=0){const r=el('div','','row'),b=el('button','Feed the card','cta alt');r.append(b);c.add(r);b.onclick=()=>{b.disabled=true;feed(c,from,cards[0],()=>{b.disabled=false;b.textContent='Feed it again';G.R.done=1;end()})}}

/* ================================================================ shell */
let cur=null;
function clean(){cur?.offs.forEach(f=>f());if(cur)cur.alive=false;tickers=[];setLabels([]);cap('');lastHit='';G.orb.free=G.orb.spin=false}
const btn=(t,cls,f)=>{const b=el('button',t,cls);b.onclick=f;return b};
function open(L,i=0){clean();$('#app').className='';const body=$('#body'),foot=$('#foot>div');body.innerHTML='';foot.innerHTML='';body.scrollTop=0;$('#foot').hidden=false;
  $('#home').hidden=false;$('#pips').innerHTML=L===FREE?'':L.steps.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');
  const m=el('p','','msg');m.setAttribute('role','status');const last=i===L.steps.length-1,nextL=LESSONS[LESSONS.indexOf(L)+1];
  const fin=()=>{P.done[L.id]=1;save();if(L===FREE||!nextL)home(true);else open(nextL)};
  const nx=btn('Skip','cta alt',()=>{snd.step();last?fin():open(L,i+1)});
  const c=cur={alive:true,offs:[],add:(...e)=>{e.forEach(x=>body.insertBefore(x,m.parentNode===body?m:null))},h:t=>c.add(el('h2',t)),p:(t,k='')=>c.add(el('p',t,k)),html:t=>c.add(el('div',t)),off:f=>c.offs.push(f),tick:f=>tickers.push(f),
    msg:(t,k='')=>{m.innerHTML=t;m.className='msg '+k},
    done:t=>{if(!c.alive)return;if(t!==undefined&&t!==''){c.msg(t,'good');requestAnimationFrame(()=>{body.scrollTop=body.scrollHeight})}nx.className='cta';nx.textContent=last?(nextL&&L!==FREE?`Next: ${nextL.t}`:'Finish'):'Next'}};
  body.append(m);if(i>0){const b=btn('<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>','cta alt prev',()=>open(L,i-1));b.setAttribute('aria-label','Previous step');foot.append(b)}
  if(L!==FREE)foot.append(nx);else $('#foot').hidden=true;
  L.steps[i](c);history.replaceState(null,'',L===FREE?'#free':`#${L.id}`)}
function home(fin){clean();cur=null;$('#app').className='home';$('#home').hidden=true;$('#pips').innerHTML='';const body=$('#body');body.innerHTML='';body.scrollTop=0;$('#foot').hidden=true;
  const T='DO NOT FOLD, SPINDLE OR MUTILATE',all=LESSONS.every(l=>P.done[l.id]);bench({cursor:false,view:{w:8.4,h:3.9,t:46,b:14}});G.orb.free=true;G.orb.yaw=-.45;G.orb.pitch=.12;
  let n=0,t=-.5;tickers.push(dt=>{t+=dt;if(n<T.length&&t>.07){t=0;B.cols[24+n]=encode(T[n]);if(B.cols[24+n]){G.chip(25+n,B.cols[24+n])}n++;draw();if(n===T.length)G.orb.spin=true}});
  const hd=el('div',`<h1>Do Not Fold</h1><p style="margin-top:8px">${all?'You’ve finished every lesson. The keypunch is yours.':'For most of the twentieth century, data was holes in paper. Punch some, and see how machines read, added and sorted them.'}</p>`,'homehead');
  const nextL=LESSONS.find(l=>!P.done[l.id]);const go1=btn(all?'Free punch':nextL===LESSONS[0]?'Start with one hole':`Continue: ${nextL.t}`,'cta',()=>open(all?FREE:nextL));go1.style.cssText='width:100%;display:block';
  const ol=el('ol','','path');[...LESSONS,FREE].forEach(L=>{const li=el('li'),b=btn(`<span><b>${L.t}</b><small>${L.s}</small></span>`,P.done[L.id]?'done':'',()=>open(L));if(P.done[L.id])b.setAttribute('aria-label',`${L.t}, finished`);li.append(b);ol.append(li)});
  body.append(hd,go1,ol);history.replaceState(null,'',location.pathname+location.search)}
$('#home').onclick=()=>home();
const h=location.hash.slice(1),L0=h==='free'?FREE:LESSONS.find(l=>l.id===h);L0?open(L0):home();
window.__pc={G,B,LESSONS,FREE,open,home,P};
