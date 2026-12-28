// Street map style in the app's colours, for OpenFreeMap vector tiles (OpenMapTiles schema)
const streetStyle=()=>{
 const name=['coalesce',['get','name:he'],['get','name']],by=(...s)=>['interpolate',['linear'],['zoom'],...s],wide=(...s)=>['interpolate',['exponential',1.5],['zoom'],...s];
 const cls=(...c)=>['match',['get','class'],c,true,false],src=(id,type,layer,o)=>({id,type,source:'o','source-layer':layer,...o});
 const text=(size,o)=>({'text-field':name,'text-font':['Noto Sans Regular'],'text-size':size,...o}),halo=(c,w=1.6)=>({'text-color':c,'text-halo-color':'#fff','text-halo-width':w});
 const road=(id,classes,min,color,edge,w)=>[
  src(id+'-edge','line','transportation',{minzoom:Math.max(min,12),filter:cls(...classes),layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':edge,'line-width':wide(...w.map((v,i)=>i%2?v+1.8:v))}}),
  src(id,'line','transportation',{minzoom:min,filter:cls(...classes),layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':color,'line-width':wide(...w)}})];
 const minor=road('minor',['minor','service'],12,'#ffffff','#ddd5c8',[12,.6,14,2.4,16,8,18,24]),third=road('third',['tertiary'],10,'#ffffff','#d9cfbf',[10,.8,14,4,16,11,18,30]),
  main=road('main',['primary','secondary'],7,'#fbe3a6','#e8c987',[7,.8,11,2,14,5.5,16,14,18,36]),fast=road('fast',['motorway','trunk'],5,'#f8cf7c','#e3ad4e',[5,.8,10,2.6,14,7,16,17,18,42]);
 return{version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{o:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},layers:[
  {id:'bg',type:'background',paint:{'background-color':'#f8f5ef'}},
  src('built','fill','landuse',{filter:cls('residential','suburb','neighbourhood','commercial','industrial','retail'),paint:{'fill-color':'#f0ebe0'}}),
  src('green','fill','landcover',{filter:cls('wood','grass'),paint:{'fill-color':'#dcebcd','fill-opacity':.8}}),
  src('park','fill','park',{paint:{'fill-color':'#d6e9c6','fill-opacity':.45}}),
  src('place-use','fill','landuse',{minzoom:12,filter:cls('school','hospital','university','stadium','cemetery'),paint:{'fill-color':'#ece4ee'}}),
  src('water','fill','water',{paint:{'fill-color':'#c9e1ee'}}),
  src('river','line','waterway',{minzoom:9,paint:{'line-color':'#b4d5e6','line-width':by(9,.6,16,3)}}),
  src('runway','line','aeroway',{minzoom:10,paint:{'line-color':'#dcdde2','line-width':by(10,1,16,24)}}),
  src('building','fill','building',{minzoom:14,paint:{'fill-color':'#e5ddcf','fill-outline-color':'#d3c8b5','fill-opacity':by(14,.3,15,1)}}),
  src('path','line','transportation',{minzoom:14,filter:cls('path','track'),paint:{'line-color':'#d2c6b2','line-width':1.2,'line-dasharray':[2,1.5]}}),
  minor[0],third[0],main[0],fast[0],minor[1],third[1],main[1],fast[1],
  src('rail','line','transportation',{minzoom:10,filter:cls('rail','transit'),paint:{'line-color':'#b3b3bc','line-width':by(10,.6,16,2),'line-dasharray':[4,2]}}),
  src('border','line','boundary',{filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],paint:{'line-color':'#dfb9c4','line-width':by(6,1.4,14,3)}}),
  src('street-name','symbol','transportation_name',{minzoom:12,filter:cls('primary','secondary','tertiary','trunk','minor','service'),layout:text(by(12,11,15,13,18,17),{'symbol-placement':'line','symbol-spacing':260}),paint:halo('#5c5346')}),
  src('road-number','symbol','transportation_name',{minzoom:9,maxzoom:14,filter:['all',cls('motorway','trunk','primary'),['has','ref']],layout:{'text-field':['get','ref'],'text-font':['Noto Sans Bold'],'text-size':11,'symbol-placement':'line','symbol-spacing':350,'text-rotation-alignment':'viewport'},paint:halo('#96660a',2)}),
  src('house','symbol','housenumber',{minzoom:16,layout:{'text-field':['get','housenumber'],'text-font':['Noto Sans Regular'],'text-size':11},paint:halo('#8a7e6b',1)}),
  src('spot','symbol','poi',{minzoom:15,filter:['<=',['get','rank'],20],layout:text(12,{'text-max-width':8}),paint:halo('#6b7f5d')}),
  src('sea','symbol','water_name',{layout:text(13,{'text-max-width':6}),paint:halo('#5b8fae',.6)}),
  src('area','symbol','place',{minzoom:12,filter:cls('suburb','neighbourhood','quarter'),layout:text(by(12,12,16,15),{'text-max-width':8}),paint:halo('#7f93a4')}),
  src('village','symbol','place',{minzoom:10,filter:cls('village','hamlet'),layout:text(by(10,12,15,17),{'text-max-width':8}),paint:halo('#35587c')}),
  src('town','symbol','place',{minzoom:7,maxzoom:15,filter:cls('town'),layout:text(by(8,13,14,20),{'text-font':['Noto Sans Bold'],'text-max-width':8}),paint:halo('#35587c',2)}),
  src('city','symbol','place',{maxzoom:14,filter:cls('city'),layout:text(by(7,15,13,25),{'text-font':['Noto Sans Bold'],'text-max-width':8,'symbol-sort-key':['get','rank']}),paint:halo('#274a6d',2)})]};
};
