// Inlines Leaflet into app.html -> ../weather.html
const fs=require('fs'),d=process.argv[2];
let h=fs.readFileSync(__dirname+'/app.html','utf8');
h=h.replace('/*LEAFLET_CSS*/',()=>fs.readFileSync(d+'/leaflet.css','utf8').replace(/url\(images[^)]*\)/g,'none'));
h=h.replace('/*LEAFLET_JS*/',()=>fs.readFileSync(d+'/leaflet.js','utf8').replace(/\/\/# sourceMappingURL.*/,''));
h=h.replace('/*NOWCAST*/',()=>fs.readFileSync(__dirname+'/nowcast.js','utf8'));
h=h.replace('/*GEO*/',()=>fs.readFileSync(__dirname+'/geo.json','utf8'));
fs.writeFileSync(__dirname+'/../weather.html',h);

// ../dist: the same page as an installable website
const out=__dirname+'/../dist';
fs.cpSync(__dirname+'/site',out,{recursive:true});
fs.writeFileSync(out+'/index.html',h.replace('<!--SITE-->','<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n<meta name="apple-mobile-web-app-title" content="מזג אוויר">\n<script>navigator.serviceWorker?.register("sw.js").catch(()=>{})</script>'));
