// Natural Earth (public domain) -> compact geo.json. Usage: node geo.js <dir with ne_*.json>
const fs=require('fs'),d=process.argv[2],rd=f=>JSON.parse(fs.readFileSync(`${d}/${f}.json`,'utf8')).features;
const near=new Set('ISR PSX JOR LBN SYR EGY CYP CYN TUR IRQ SAU GRC'.split(' '));
const polys=(f,k)=>(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates).map(p=>p.map(r=>{const o=[];let a,b;for(const [x,y] of r){const X=+x.toFixed(k),Y=+y.toFixed(k);if(X!==a||Y!==b)o.push([a=X,b=Y])}return o}).filter(r=>r.length>3)).filter(p=>p.length);
const id=f=>f.properties.ADM0_A3||f.properties.adm0_a3;
const land=[...rd('ne_50m_admin_0_countries').filter(f=>!near.has(id(f))).flatMap(f=>polys(f,2)),...rd('ne_10m_admin_0_countries').filter(f=>near.has(id(f))).flatMap(f=>polys(f,3))];
const lakes=rd('ne_10m_lakes').filter(f=>{const c=f.geometry.coordinates.flat(3),x=c[0],y=c[1];return (f.properties.scalerank??9)<=2||(x>25&&x<50&&y>22&&y<42)}).flatMap(f=>polys(f,3));
const il=[['ירושלים',31.778,35.22,4],['תל אביב',32.08,34.78,4],['חיפה',32.8,34.99,5],['באר שבע',31.25,34.79,5],['אילת',29.557,34.95,5],['אשדוד',31.8,34.65,7],['נתניה',32.32,34.855,7],['טבריה',32.79,35.53,7],['קריית שמונה',33.207,35.57,7],['מצפה רמון',30.61,34.80,7],['ראשון לציון',31.96,34.8,9],['פתח תקווה',32.087,34.887,9],['אשקלון',31.67,34.57,8],['חדרה',32.434,34.92,8],['עפולה',32.61,35.29,8],['צפת',32.965,35.5,8],['נהריה',33.006,35.095,8],['דימונה',31.07,35.03,8],['ערד',31.26,35.21,8],['מודיעין',31.9,35.01,9],['בית שאן',32.5,35.5,9],['כרמיאל',32.915,35.295,9],['רחובות',31.894,34.81,10],['הרצליה',32.165,34.845,10],['בית שמש',31.745,34.99,10],['נצרת',32.7,35.3,9],['עכו',32.927,35.08,10]];
const pl=rd('ne_10m_populated_places').map(f=>f.properties).map(p=>({...Object.fromEntries(Object.entries(p).map(([k,v])=>[k.toLowerCase(),v]))})).filter(p=>p.name_he&&p.adm0_a3!=='ISR'&&!/ירושלים/.test(p.name_he)).sort((a,b)=>a.min_zoom-b.min_zoom||b.pop_max-a.pop_max).map(p=>[p.name_he,+p.latitude.toFixed(2),+p.longitude.toFixed(2),Math.round(p.min_zoom)]);
// Roads and built-up areas for the region around Israel only
const near2=c=>c.some(([x,y])=>x>31&&x<39.5&&y>28&&y<36.5);
const roads=rd('ne_10m_roads').filter(f=>!/Ferry|Track|Unknown/.test(f.properties.type)).flatMap(f=>f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates).filter(near2).map(l=>l.map(c=>[+c[0].toFixed(3),+c[1].toFixed(3)]).filter((c,i,a)=>!i||c[0]!==a[i-1][0]||c[1]!==a[i-1][1])).filter(l=>l.length>1);
const urban=rd('ne_10m_urban_areas').filter(f=>near2((f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates)[0][0])).flatMap(f=>polys(f,3));
const countries=rd('ne_50m_admin_0_countries').map(f=>f.properties).filter(p=>p.NAME_HE&&p.TYPE!=='Dependency'&&id({properties:p})!=='PSX').map(p=>[p.NAME_HE,+p.LABEL_Y.toFixed(2),+p.LABEL_X.toFixed(2),Math.max(4,Math.ceil(p.MIN_LABEL))]);
console.log(roads.length,'roads',urban.length,'urban',countries.length,'countries');
const out=JSON.stringify({land,lakes,urban,roads,countries,cities:[...il,...pl]}).replace(/</g,'\\u003c');fs.writeFileSync(__dirname+'/geo.json',out);console.log(land.length,lakes.length,pl.length,out.length);
