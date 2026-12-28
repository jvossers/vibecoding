/* Card format, character code and machine logic. No rendering in this file.
   A column is a 12-bit mask. Bit 0 = row 12 (top edge) ... bit 11 = row 9 (bottom edge). */
export const ROWS=['12','11','0','1','2','3','4','5','6','7','8','9'];
export const bit=r=>1<<ROWS.indexOf(String(r));

/* Inches. ISO 1682 column pitch; 80 columns centred on the card. */
export const CARD={w:7.375,h:3.25,t:.007,col0:.251,pitch:.087,row0:.25,rowPitch:.25,hw:.055,hh:.125};
export const colX=c=>-CARD.w/2+CARD.col0+(c-1)*CARD.pitch;      // c = 1..80, card centre = 0
export const rowY=i=>CARD.h/2-CARD.row0-i*CARD.rowPitch;        // i = 0..11

/* IBM 029 (EBCDIC) keypunch code */
const CODE={' ':0,'&':bit(12),'-':bit(11),'/':bit(0)|bit(1)};
for(let d=0;d<10;d++)CODE[d]=bit(d);
[...'ABCDEFGHI'].forEach((c,i)=>CODE[c]=bit(12)|bit(i+1));
[...'JKLMNOPQR'].forEach((c,i)=>CODE[c]=bit(11)|bit(i+1));
[...'STUVWXYZ'].forEach((c,i)=>CODE[c]=bit(0)|bit(i+2));
[[12,{3:'.',4:'<',5:'(',6:'+',7:'|'}],[11,{2:'!',3:'$',4:'*',5:')',6:';'}],[0,{3:',',4:'%',5:'_',6:'>',7:'?'}],[null,{2:':',3:'#',4:'@',5:"'",6:'=',7:'"'}]]
  .forEach(([z,m])=>{for(const k in m)CODE[m[k]]=(z===null?0:bit(z))|bit(8)|bit(k)});
export {CODE};
const BACK=new Map(Object.entries(CODE).map(([c,m])=>[m,c]));
export const encode=ch=>CODE[ch.toUpperCase()]??null;
export const decode=m=>BACK.get(m)??null;
export const holesOf=m=>ROWS.filter((_,i)=>m>>i&1);
export const say=m=>{const h=holesOf(m),k=h.indexOf('8'); // convention: 12-8-3, zone then 8 then digit
  if(k>0&&+h[k-1]>=2&&+h[k-1]<=7)[h[k-1],h[k]]=[h[k],h[k-1]];return h.join('-')||'no holes'};
export function punch(text,at=1){const c=new Array(80).fill(0);[...text].forEach((ch,i)=>{if(at-1+i<80)c[at-1+i]=encode(ch)??0});return c}

/* Cards are fed 9-edge first, so time runs 9,8,...,1,0,11,12 */
export const TIMES=['9','8','7','6','5','4','3','2','1','0','11','12'];
export const timeOf=r=>TIMES.indexOf(String(r));
export const contact=(mask,u)=>{ // is a brush touching the roller at index time u?
  const i=Math.round(u);return i>=0&&i<12&&Math.abs(u-i)<=CARD.hh/CARD.rowPitch/2&&!!(mask&bit(TIMES[i]))};

/* Counter: a wheel is clutched in at its digit's time and released at 0 time, then carries ripple */
export function addCycle(total,add,n=3){
  const D=v=>String(v).padStart(n,'0').slice(-n).split('').map(Number),a=D(total),d=D(add),carry=new Array(n).fill(0);
  for(let i=n-1,c=0;i>=0;i--){carry[i]=c;c=a[i]+d[i]+c>9?1:0}
  return {from:a,d,carry,total:(total+add)%10**n,at:u=>a.map((v,i)=>v+Math.min(d[i],Math.max(0,u-(9-d[i])))+carry[i]*Math.min(1,Math.max(0,(u-10)/1.5)))};
}

/* Sorter: pocket nearest the feed first. The first hole sensed (from the 9 edge) picks the pocket. */
export const POCKETS=['R','12','11','0','1','2','3','4','5','6','7','8','9'];
export function pocketOf(mask,zoneOnly=false){
  for(const r of TIMES){if(zoneOnly&&+r>=1&&+r<=9)continue;if(mask&bit(r))return r}
  return 'R';
}
export function sortPass(deck,col,zoneOnly=false){ // deck: [{cols}], returns pockets and the regathered deck
  const p=Object.fromEntries(POCKETS.map(k=>[k,[]]));
  const route=deck.map(c=>{const k=pocketOf(c.cols[col-1],zoneOnly);p[k].push(c);return k});
  const order=zoneOnly?['12','11','0','R']:['R','0','1','2','3','4','5','6','7','8','9','11','12'];
  if(zoneOnly){order.pop();order.unshift('R')}
  return {route,pockets:p,deck:order.flatMap(k=>p[k])};
}

/* Column binary: row 12 is the most significant of 12 bits, row 9 the least */
export const binValue=m=>ROWS.reduce((s,_,i)=>s+((m>>i&1)<<(11-i)),0);
export const BYTES_PER_CARD=80*12/8;
export const PROGRAM=[
 'C     ADD UP THE NUMBERS 1 TO 100',
 '      ISUM = 0',
 '      DO 10 I = 1, 100',
 '   10 ISUM = ISUM + I',
 '      WRITE (6,20) ISUM',
 '   20 FORMAT (7H SUM = ,I6)',
 '      STOP',
 '      END'].map((l,i)=>l.padEnd(72)+'SUM'+String((i+1)*10).padStart(5,'0'));
