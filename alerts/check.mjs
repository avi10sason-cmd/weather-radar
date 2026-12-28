// Runs every few minutes in GitHub Actions: estimates rain at the owner's place and sends a Web Push message.
// Everything personal is in the RAIN_ALERT secret. The logs of a public repository are public: never print the place or the result.
import fs from 'node:fs';import vm from 'node:vm';import zlib from 'node:zlib';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const lib=vm.runInNewContext(fs.readFileSync(new URL('../src/nowcast.js',import.meta.url),'utf8')+';({nowcast,DBZ})',{Uint8Array,Math});
const b64=b=>Buffer.from(b).toString('base64url'),un=s=>Buffer.from(s,'base64url');

// 8-bit RGBA PNG -> dBZ per pixel
export function decode(png){
 let o=8,w=0,h=0;const parts=[];
 while(o<png.length){const n=png.readUInt32BE(o),t=png.toString('latin1',o+4,o+8),d=png.subarray(o+8,o+8+n);
  if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);if(d[8]!==8||d[9]!==6||d[12])throw new Error('unexpected PNG type')}else if(t==='IDAT')parts.push(d);o+=n+12}
 const r=zlib.inflateSync(Buffer.concat(parts)),s=w*4,p=Buffer.alloc(s*h),out=new Uint8Array(w*h);
 for(let y=0;y<h;y++){const f=r[y*(s+1)],q=y*(s+1)+1,k=y*s;
  for(let x=0;x<s;x++){const a=x>3?p[k+x-4]:0,b=y?p[k+x-s]:0,c=x>3&&y?p[k+x-s-4]:0;let e=0;
   if(f===1)e=a;else if(f===2)e=b;else if(f===3)e=(a+b)>>1;else if(f===4){const v=a+b-c,A=Math.abs(v-a),B=Math.abs(v-b),C=Math.abs(v-c);e=A<=B&&A<=C?a:B<=C?b:c}
   p[k+x]=r[q+x]+e}}
 for(let i=0,k=0;k<out.length;i+=4,k++){const A=p[i+3];if(A)out[k]=A<255?Math.max(0,(A-50)/10|0):lib.DBZ[p[i]<<16|p[i+1]<<8|p[i+2]]??50}
 return out;
}
const get=async u=>{for(let i=0;;i++){try{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error('HTTP '+r.status);return r}catch(e){if(i>1)throw e;await new Promise(z=>setTimeout(z,3000))}}};
export async function estimate(lat,lng){
 const d=await(await get('https://api.rainviewer.com/public/weather-maps.json')).json(),last=d.radar.past.slice(-4),H=160,n=H*2,Z=32768,t=Math.sin(lat*Math.PI/180);
 const x0=Math.round((lng+180)/360*Z)-H,y0=Math.round((.5-Math.log((1+t)/(1-t))/(4*Math.PI))*Z)-H;
 const ws=[];for(const f of last){const w=new Uint8Array(n*n);
  for(let ty=y0>>9;ty<=(y0+n-1)>>9;ty++)for(let tx=x0>>9;tx<=(x0+n-1)>>9;tx++){
   const o=decode(Buffer.from(await(await get(`${d.host}${f.path}/512/6/${tx&63}/${ty}/2/0_0.png`)).arrayBuffer()));
   for(let y=Math.max(y0,ty*512);y<Math.min(y0+n,ty*512+512);y++)for(let x=Math.max(x0,tx*512);x<Math.min(x0+n,tx*512+512);x++)w[(y-y0)*n+x-x0]=o[(y-ty*512)*512+x-tx*512]}
  ws.push({n,d:w})}
 return{...lib.nowcast(ws),t:last.at(-1).time};
}

// What to say, if anything. One alert per spell of rain: 90 dry minutes start a new spell.
export function decide(r,state,now,place,quiet){
 const first=Math.max(0,Math.round((now-r.t)/300));if(first>6)return{state};
 const list=r.at.slice(first,first+10),i=list.findIndex(a=>a&&a.p>=.35);if(i<0)return{state};
 const fresh=now-(state.seen||0)>5400,next={...state,seen:now};
 const hour=+new Date(now*1000).toLocaleString('en-GB',{hour:'2-digit',hour12:false,timeZone:'Asia/Jerusalem'})%24;
 if(!fresh||quiet&&(hour>=23||hour<7))return{state:next};
 const v=Math.max(...list.slice(i,i+4).map(a=>a&&a.p>=.35?a.v:0)),m=(10**(v/10)/200)**(1/1.6),power=m<2.5?'גשם קל':m<8?'גשם':'גשם חזק';
 return{state:next,msg:{title:i===0?`יורד ${power}`:i===1?`${power} בדקות הקרובות`:`${power} בעוד כ־${i*5} דקות`,body:`${place}. לחיצה פותחת את המכ"ם.`}};
}

// Web Push: RFC 8291 (aes128gcm) and RFC 8292 (VAPID)
export async function push(c,msg){
 const me=crypto.createECDH('prime256v1'),pub=me.generateKeys(),ua=un(c.sub.keys.p256dh),salt=crypto.randomBytes(16),hk=(ikm,s,info,n)=>Buffer.from(crypto.hkdfSync('sha256',ikm,s,info,n));
 const ikm=hk(me.computeSecret(ua),un(c.sub.keys.auth),Buffer.concat([Buffer.from('WebPush: info\0'),ua,pub]),32);
 const g=crypto.createCipheriv('aes-128-gcm',hk(ikm,salt,'Content-Encoding: aes128gcm\0',16),hk(ikm,salt,'Content-Encoding: nonce\0',12));
 const body=Buffer.concat([salt,Buffer.from([0,0,16,0,65]),pub,g.update(JSON.stringify(msg)),g.update(Buffer.from([2])),g.final(),g.getAuthTag()]);
 const url=new URL(c.sub.endpoint),head=b64('{"typ":"JWT","alg":"ES256"}')+'.'+b64(JSON.stringify({aud:url.origin,exp:Math.floor(Date.now()/1000)+43200,sub:'https://avi10sason-cmd.github.io/weather-radar/'}));
 const sig=crypto.sign('sha256',Buffer.from(head),{key:crypto.createPrivateKey({key:c.key,format:'jwk'}),dsaEncoding:'ieee-p1363'});
 const k=b64(Buffer.concat([Buffer.from([4]),un(c.key.x),un(c.key.y)]));
 const r=await fetch(url,{method:'POST',headers:{authorization:`vapid t=${head}.${b64(sig)}, k=${k}`,'content-encoding':'aes128gcm','content-type':'application/octet-stream',ttl:'1800',urgency:'high'},body});
 if(r.status===404||r.status===410)throw new Error('The phone is no longer registered. Open the site at #alerts and save a new code.');
 if(!r.ok)throw new Error('Push service answered '+r.status);
}

export async function main(file='state.json'){
 const raw=(process.env.RAIN_ALERT||'').trim();if(!raw){console.log('Alerts are not set up.');return}
 let c;try{c=JSON.parse(un(raw).toString());if(!c.sub.endpoint||!c.key.d||!isFinite(c.lat))throw 0}catch{throw new Error('The RAIN_ALERT secret is not a valid code. Copy it again from the site.')}
 let state={};try{state=JSON.parse(fs.readFileSync(file,'utf8'))}catch{}
 const before=JSON.stringify(state),id=crypto.createHash('sha256').update(raw).digest('hex').slice(0,16);
 if(state.id!==id){await push(c,{title:'התראות הגשם פועלות',body:`נשלח לך הודעה כשיתקרב גשם אל ${c.name}.`});state={id}}
 const r=decide(await estimate(c.lat,c.lng),state,Date.now()/1000,c.name,c.quiet);
 if(r.msg)await push(c,r.msg);
 fs.writeFileSync(file,JSON.stringify(r.state));
 if(process.env.GITHUB_OUTPUT&&JSON.stringify(r.state)!==before)fs.appendFileSync(process.env.GITHUB_OUTPUT,'changed=1\n');
 console.log('Checked.');
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href)main().catch(e=>{console.error(e.message);process.exit(1)});
