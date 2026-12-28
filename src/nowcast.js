// Short-range rain estimate from radar movement. Pure functions; no DOM.
// A window is {n, d}: an n x n Uint8Array of dBZ (0 = dry) centred on the place. Windows are 10 minutes apart, oldest first.
// RainViewer's "Universal Blue" colours, one per dBZ from 15 up (weaker echoes are told apart by transparency)
const DBZ={};'88ddee 6cd1eb 51c5e8 36bae5 1baee2 00a3e0 009ad5 0091ca 0088bf 007fb4 0077aa 0070a3 00699c 006295 005b8e 005588 005180 004e78 004a70 004768 ffee00 ffe000 ffd200 ffc500 ffb700 ffaa00 ff9f00 ff9500 ff8b00 ff8100 ff4400 f23600 e62800 d91b00 cd0d00 c10000 a80000 8f0000 760000 5d0000 ffaaff ff9fff ff95ff ff8bff ff81ff ff77ff'.split(' ').forEach((h,i)=>DBZ[parseInt(h,16)]=15+i);
const WET=12; // dBZ, about 0.2 mm per hour; weaker echoes are often noise
const NOW_SPAN=60,NOW_STEP=5;

// Displacement in pixels per 10 minutes that best carries each window onto the next one
function motion(ws){
 const n=ws[0].n,M=20,pairs=ws.slice(1).map((b,i)=>[ws[i].d,b.d]);
 let wet=0;for(const v of ws.at(-1).d)if(v>=WET)wet++;
 if(wet<25)return{wet,ok:false};
 const score=(dx,dy,st)=>{let ab=0,aa=0,bb=0;
  for(const [a,b] of pairs)for(let y=M;y<n-M;y+=st)for(let x=M;x<n-M;x+=st){const B=b[y*n+x],A=a[(y-dy)*n+x-dx];if(A|B){ab+=A*B;aa+=A*A;bb+=B*B}}
  return aa&&bb?ab/Math.sqrt(aa*bb):0};
 let best={s:-1};
 for(let dy=-M;dy<=M;dy+=2)for(let dx=-M;dx<=M;dx+=2){const s=score(dx,dy,3)-(dx*dx+dy*dy)*2e-5;if(s>best.s)best={s,dx,dy}}
 const c=best;best={s:-1};
 for(let dy=Math.max(-M,c.dy-2);dy<=Math.min(M,c.dy+2);dy++)for(let dx=Math.max(-M,c.dx-2);dx<=Math.min(M,c.dx+2);dx++){const s=score(dx,dy,1);if(s>best.s)best={s,dx,dy}}
 return{wet,ok:best.s>=.3,...best};
}

// Share of wet pixels (p) and mean dBZ (v) expected at the centre m minutes after the last window:
// look upstream, in a circle that widens with time
function ahead(w,mv,m){
 const n=w.n,c=n>>1,X=c-mv.dx*m/10,Y=c-mv.dy*m/10,r=1.5+m/8;let all=0,wet=0,sum=0;
 for(let y=Math.ceil(Y-r);y<=Y+r;y++)for(let x=Math.ceil(X-r);x<=X+r;x++){if((x-X)**2+(y-Y)**2>r*r||x<0||y<0||x>=n||y>=n)continue;all++;const v=w.d[y*n+x];if(v>=WET){wet++;sum+=v}}
 return{p:all?wet/all:0,v:wet?sum/wet:0};
}
// at[i] is the estimate i*NOW_STEP minutes after the last window (null when the movement is unclear).
// Checked on past radar, dry points, next 30 minutes: p>=.2 caught 73% of arrivals (53% of alarms right), p>=.5 53% (69% right).
function nowcast(ws){
 const mv=motion(ws),w=ws.at(-1),at=[];
 for(let m=0;m<=NOW_SPAN+15;m+=NOW_STEP)at.push(mv.ok||!m?ahead(w,mv.ok?mv:{dx:0,dy:0},m):null);
 return{...mv,at};
}
