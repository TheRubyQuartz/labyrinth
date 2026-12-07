// Labyrinth content adapter. The attributed reference renderer owns motion, VFX and sound.
import {openHomeDestination} from './labyrinth-home-navigation.js?v=b5690c79e78b';
const skillsUrl=new URL('./labyrinth-skills.json',import.meta.url);
const portfolioSkills=await fetch(skillsUrl).then(response=>response.ok?response.json():[]).catch(()=>[]);
const appRoot=new URL('../../',import.meta.url);

export function installLabyrinth({config,geometry,textures,Geometry,Attribute,DataTexture,Data3DTexture,RGBA,Byte,Linear,SRGB}){
 const root='/labyrinth/reference/igloo-complete/labyrinth/';
 const destination=view=>'/labyrinth/?view='+view;
 config.manifesto={title:'////// Follow your curiosity',text:'Interact with the world. Train through experience. Explore what is possible. Preserve what matters, and help change the world for the better.'};
 config.copyright='// Interactive world';config.rights='Interaction. Training.\nExploration.';config.follow='/// Explore Labyrinth';
 config.social=[{name:'Archive',link:destination('archive')},{name:'Community',link:destination('social')}];
 const exhibit=(title,hash,model,obj,content,links)=>({title,hash,date:'10/15/2026',temp:0,obj,innerobject:model,interior:{enabled:true,title:'////// '+title,content,socialTitle:'/// Connected destinations',social:[{name:'Archive',link:destination('archive')},{name:'Community',link:destination('social')}],linkTitle:'/// Enter Labyrinth',links,obj:model,objScale:1.05}});
 config.cubes=[
  exhibit('LIVING ARCHIVE / Blue crab','living-archive','lab-specimen','cube3','Start with a living subject, then follow its connections. The archive brings together anatomy, movement, habitats, social significance, models, graphics, video and sound.\n\nThis sculptural blue-crab exhibit is a navigation model, not a scientific scan. Open the source-backed record to examine its collections and evidence.',[{name:'Explore the archive',link:destination('archive')},{name:'Open blue crab',link:'/labyrinth/?entry=SP-001'}]),
  exhibit('ENVIRONMENTS / Connected habitats','environments','lab-habitat','cube1','Explore environments as connected systems: terrain, water, living communities and the forces that change them.\n\nThis miniature alpine habitat is an illustrative scene. Discover habitat records, compare environmental evidence, or enter the workshop to begin an investigation.',[{name:'Environment records',link:destination('archive')},{name:'Enter workshop',link:destination('workshop')}]),
  exhibit('ASSETS / Field instruments','field-assets','lab-asset','cube3','Tools connect observations to evidence. This environmental monitoring station combines a wind sensor, protected instruments, a solar panel and a field tripod.\n\nThe model is an illustrative asset, not a live sensor. Explore the asset and marketplace collections to connect equipment with an investigation.',[{name:'Browse assets',link:destination('marketplace')},{name:'Start an investigation',link:destination('workshop')}])
 ];
 const particleShapes=['lab-workshop','lab-archive','lab-social'];
 if(portfolioSkills.length){
  config.links=portfolioSkills.map((skill,index)=>{
   const url=new URL(appRoot);
   url.search=new URLSearchParams({view:'workshop',lesson:skill.id}).toString();
   return {title:skill.name,url:url.pathname+url.search,vdb:particleShapes[index%particleShapes.length],scale:1.15};
  });
 }else config.links=particleShapes.map(vdb=>({title:'Workshop',url:destination('workshop'),vdb,scale:1.15}));
 const geometryCache=new Map(),originalLoad=geometry.load.bind(geometry);
 geometry.load=function(name,...args){const key=/^lab-(specimen|habitat|world|asset|globe|expedition-book|expedition-calendar|expedition-kit)\.drc$/.test(name)?name.slice(4,-4):null;if(!key)return originalLoad(name,...args);if(!geometryCache.has(key))geometryCache.set(key,fetch(root+key+'.json').then(r=>{if(!r.ok)throw Error('Missing Labyrinth model: '+key);return r.json()}).then(async data=>{const response=await fetch(root+data.binary);if(!response.ok)throw Error('Missing Labyrinth geometry: '+key);const binary=await response.arrayBuffer(),g=new Geometry();for(const [name,a]of Object.entries(data.attributes))g.setAttribute(name,new Attribute(new Float32Array(binary,a.offset,a.length),a.itemSize));if(data.index)g.setIndex(new Attribute(new Uint32Array(binary,data.index.offset,data.index.length),1));g.computeBoundingBox();g.computeBoundingSphere();return g}));return geometryCache.get(key)};
 const cache=new Map(),originalTexture=textures.load.bind(textures);
 function texture(data,w,h){const t=new DataTexture(data,w,h,RGBA,Byte);t.minFilter=t.magFilter=Linear;t.needsUpdate=true;t._loaded=Promise.resolve(t);return t}
 function palette(){const colors=[[50,101,111],[74,154,193],[75,114,83],[115,96,77],[215,231,229],[22,33,41],[205,179,112],[135,153,169]],w=256,h=128,a=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=colors[Math.floor(x/32)],shade=.25+.85*y/(h-1),i=(y*w+x)*4;for(let k=0;k<3;k++)a[i+k]=Math.min(255,c[k]*shade);a[i+3]=255}const t=texture(a,w,h);t.colorSpace=SRGB;return t}
 function wordmark(){const w=768,h=128,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.font='900 92px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('LABYRINTH',w/2,h/2,w-20);const pixels=ctx.getImageData(0,0,w,h).data;
  function distances(inside){const d=new Float32Array(w*h);for(let i=0;i<d.length;i++)d[i]=(pixels[i*4+3]>127)===inside?0:1e4;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(x)d[i]=Math.min(d[i],d[i-1]+1);if(y)d[i]=Math.min(d[i],d[i-w]+1);if(x&&y)d[i]=Math.min(d[i],d[i-w-1]+1.414)}for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(x<w-1)d[i]=Math.min(d[i],d[i+1]+1);if(y<h-1)d[i]=Math.min(d[i],d[i+w]+1);if(x<w-1&&y<h-1)d[i]=Math.min(d[i],d[i+w+1]+1.414)}return d}
  const a=distances(true),b=distances(false),rgba=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,j=((h-y-1)*w+x)*4,v=Math.max(0,Math.min(255,128+(b[i]-a[i])*16));rgba[j]=rgba[j+1]=rgba[j+2]=v;rgba[j+3]=255}return texture(rgba,w,h)
 }
 const box=(x,y,z,a,b,c)=>{const q=[Math.abs(x)-a,Math.abs(y)-b,Math.abs(z)-c];return Math.hypot(...q.map(v=>Math.max(0,v)))+Math.min(0,Math.max(...q))};
 const sphere=(x,y,z,r)=>Math.hypot(x,y,z)-r;
 const capsule=(x,y,z,a,b,r)=>{const p=[x-a[0],y-a[1],z-a[2]],d=b.map((v,i)=>v-a[i]),t=Math.max(0,Math.min(1,p.reduce((s,v,i)=>s+v*d[i],0)/d.reduce((s,v)=>s+v*v,0)));return Math.hypot(...p.map((v,i)=>v-d[i]*t))-r};
 function sdf(kind,x,y,z){
  // Unfurled parchment scroll: bowed sheet, prominent rolled ends and spindle tips.
  if(kind==='journal'){
   const sheetZ=.035*Math.cos(y*11.)+.018*Math.sin(x*9.);
   let d=box(x,y,z-sheetZ,.205,.215,.012);
   for(const side of [-1,1]){
    const roll=Math.max(Math.hypot(y-side*.225,z-.025)-.055,Math.abs(x)-.24);
    const spindle=capsule(x,y,z,[-.275,side*.225,.025],[.275,side*.225,.025],.017);
    d=Math.min(d,roll,spindle);
    for(const tip of [-1,1])d=Math.min(d,sphere(x-tip*.275,y-side*.225,z-.025,.026));
   }
   return d;
  }
  // Grandfather clock: arched hood, circular dial, hollow pendulum case and plinth.
  if(kind==='calendar'){const dial=Math.hypot(x,y-.19);let d=Math.min(box(x,y+.29,z,.15,.035,.095),box(x,y+.07,z+.035,.105,.2,.035),box(x-.115,y+.07,z,.018,.2,.075),box(x+.115,y+.07,z,.018,.2,.075),box(x,y-.18,z,.15,.11,.075),Math.max(Math.hypot(x,y-.27)-.145,Math.abs(z)-.075));d=Math.max(d,-Math.max(.115-dial,Math.abs(z-.07)-.028));return Math.min(d,Math.max(Math.abs(dial-.113)-.012,Math.abs(z-.085)-.013),capsule(x,y,z,[0,.19,.085],[.065,.23,.085],.009),capsule(x,y,z,[0,.19,.085],[0,.275,.085],.008),capsule(x,y,z,[0,.065,.07],[0,-.17,.07],.008),sphere(x,y+.18,z-.07,.047))}
  // Hatchet: curved wooden handle and a flared, bevelled cutting head.
  if(kind==='kit'){const handle=Math.min(capsule(x,y,z,[-.055,-.3,0],[.025,.06,0],.027),capsule(x,y,z,[.025,.06,0],[.04,.23,0],.026));const blade=Math.max(Math.abs(z)-(.022+.035*Math.max(0,(x+.2)/.3)),Math.abs(y-.18)-(.065+.28*Math.max(0,.06-x)),x-.075,-.25-x);return Math.min(handle,blade,box(x-.105,y-.18,z,.045,.055,.045))}
  if(kind==='archive'){let d=box(x,y+.28,z,.31,.035,.18);for(const yy of [-.13,.05,.23])d=Math.min(d,box(x,y-yy,z,.29,.025,.17));for(const xx of [-.31,.31])d=Math.min(d,box(x-xx,y,z,.025,.31,.18));for(let i=0;i<5;i++)d=Math.min(d,box(x+.22-i*.105,y+.02,z,.035,.22,.12));return d}
  if(kind==='workshop'){const shaft=capsule(x,y,z,[-.22,-.26,0],[.17,.22,0],.06),ring=Math.hypot(Math.hypot(x-.22,y-.26)-.12,z)-.045;return Math.min(shaft,Math.max(ring,-box(x-.29,y-.34,z,.08,.07,.1)),capsule(x,y,z,[.22,-.26,.04],[-.18,.22,.04],.035),box(x+.21,y-.25,z-.04,.12,.045,.07))}
  const points=[[-.24,.14,0],[.23,.14,0],[0,-.24,0]];let d=99;for(const p of points)d=Math.min(d,sphere(x-p[0],y-p[1],z,.12));for(let i=0;i<3;i++)d=Math.min(d,capsule(x,y,z,points[i],points[(i+1)%3],.035));return d;
 }
 function volume(kind){const n=48,a=new Uint8Array(n*n*n*4),eps=.005;for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){const px=(x+.5)/n-.5,py=(y+.5)/n-.5,pz=(z+.5)/n-.5,d=sdf(kind,px,py,pz),g=[sdf(kind,px+eps,py,pz)-sdf(kind,px-eps,py,pz),sdf(kind,px,py+eps,pz)-sdf(kind,px,py-eps,pz),sdf(kind,px,py,pz+eps)-sdf(kind,px,py,pz-eps)],len=Math.hypot(...g)||1,i=((z*n+y)*n+x)*4;for(let k=0;k<3;k++)a[i+k]=Math.round(127.5+127.5*g[k]/len);a[i+3]=Math.round(127.5+Math.max(-1,Math.min(1,d/2))*127.5)}const t=new Data3DTexture(a,n,n,n);t.format=RGBA;t.type=Byte;t.minFilter=t.magFilter=Linear;t.needsUpdate=true;t._loaded=Promise.resolve(t);return t}
 textures.load=function(name,...args){let key=null;if(name==='ui/logo-datatexture.ktx2')key='logo';else if(/(?:cubes\/)?lab-(specimen|habitat|world|asset)(?:_dark)?_color\.ktx2/.test(name))key='palette';else if(name.startsWith('volumes/lab-'))key=name.slice(12,-5);if(key){if(!cache.has(key))cache.set(key,key==='logo'?wordmark():key==='palette'?palette():volume(key));return cache.get(key)}return originalTexture(name,...args)};
 // Keep local destination navigation in the parent app, never nested inside the scene frame.
 const open=window.open.bind(window);window.open=(url,...args)=>{
  if(typeof url==='string'&&url.startsWith(appRoot.pathname+'?')){
   const destinationUrl=new URL(url,appRoot);
   if(destinationUrl.searchParams.has('lesson')){
    try{
     const project=sessionStorage.getItem('labyrinth-home-project');
     if(project)destinationUrl.searchParams.set('journey',project);
    }catch{}
   }
   openHomeDestination(destinationUrl);
   return {focus(){}};
  }
  return open(url,...args);
 };
 window.__labyrinthContent={models:['igloo','specimen','habitat','asset','globe'],destinations:config.links.map(x=>({title:x.title,url:x.url})),exhibits:config.cubes.map(x=>x.hash)};
}
