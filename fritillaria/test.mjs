import fs from 'fs';
const src=fs.readFileSync(process.argv[2]||new URL('index.html',import.meta.url),'utf8').match(/\/\* =+ GENETICS[\s\S]*END GENETICS =+ \*\//)[0];
const G=new Function(src+';return{F,founderGenome,pheno,compat,sow,child,rng,matchScore,ancestry,encodeG,decodeG,inbreeding,QK}')();
const {F,founderGenome,pheno,compat,sow,child,rng,matchScore,ancestry,encodeG,decodeG}=G;
const fi=id=>F.findIndex(f=>f.id===id),g=id=>founderGenome(fi(id));let bad=0;const ok=(c,m)=>{console.log((c?'ok  ':'FAIL')+' '+m);if(!c)bad++};
const r=rng(7),many=(a,b,n=4000)=>Array.from({length:n},()=>pheno(child(a,b,r)));
// founders reproduce measured values
let worst=0;for(const f of F){const p=pheno(founderGenome(F.indexOf(f)));f.v.forEach((v,i)=>{const k=G.QK[i];if(!((k==='stem'||k==='bract')&&f.A[0]==='a')&&!['nfl','bracts'].includes(k))worst=Math.max(worst,Math.abs(p[k]-v)/(Math.abs(v)||1))})}
ok(worst<1e-6,'founders match table, worst rel err '+worst.toExponential(1));
const smell={chit:1,radd:0,edu:0,kash:0,lutea:2,obeauty:1,helena:0,dream:1,fantasy:0,garland:2,sunset:1,rbeauty:1};
ok(Object.entries(smell).every(([k,v])=>pheno(g(k)).smell===v),'smell classes match table');
const fr=(a,f)=>a.filter(f).length/a.length;
const f1=many(g('aurora'),g('lutea'));ok(fr(f1,p=>p.yellow)===0,'orange x yellow F1: no yellow');
const one=child(g('aurora'),g('lutea'),r),f2=many(one,one);const y=fr(f2,p=>p.yellow);ok(Math.abs(y-.25)<.03,'F2 yellow '+y.toFixed(3));
const bc=fr(many(one,g('lutea')),p=>p.yellow);ok(Math.abs(bc-.5)<.03,'backcross yellow '+bc.toFixed(3));
const rec=many(one,g('lutea'),8000),rc=fr(rec,p=>p.yellow!==p.A.every(a=>a==='a'));ok(rc>.1&&rc<.3,'Y-A recombination '+rc.toFixed(3));
const selfF=many(one,one).reduce((s,p)=>s+p.F,0)/4000;ok(Math.abs(selfF-.5)<.03,'selfing F '+selfF.toFixed(3));
ok(compat(g('edu'),g('aurora')).s===0&&compat(g('kash'),g('inod')).s===0,'eduardii x imperialis: no seed');
const h=child(g('radd'),g('chit'),r);const ph=pheno(h);ok(compat(h,g('edu')).s>.1,'eduardii x hybrid possible '+compat(h,g('edu')).s.toFixed(2));
ok(ph.smell===0&&ph.yellow&&ph.early,'raddeana x chitralensis: early, yellow, odourless');
const t=child(g('maxima'),g('aurora'),r);ok(t.length===3&&compat(t,g('aurora')).s===0,'4x x 2x = sterile triploid');
ok(JSON.stringify(decodeG(encodeG(f1&&one)))===JSON.stringify(one)&&decodeG('zzz')===null,'share code, length '+encodeG(child(one,h,r)).length);
const kf=many(g('aurora'),g('kash'));ok(fr(kf,p=>p.smell===1)===1,'imperialis x kashmirensis: weak smell');console.log('   F1 early share',fr(kf,p=>p.early),'height',Math.round(kf.reduce((s,p)=>s+p.height,0)/kf.length));
process.exit(bad?1:0);
