import {archiveFinderTools} from './labyrinth-archive-finder.js?v=db20312acbed';
import {createHomepageGlobe} from './homepage-globe.js?v=db20312acbed';
const searchStyles=document.createElement('link');searchStyles.rel='stylesheet';searchStyles.href=new URL('./globe-search.css?v=db20312acbed',import.meta.url).href;document.head.append(searchStyles);
import {createExpeditionScene} from './labyrinth-expedition.js?v=db20312acbed';
import {installSceneScrollbar} from './labyrinth-scrollbar.js?v=db20312acbed';
import {homeNavigation,networkOwnsHomepageOverlay,openHomeDestination} from './labyrinth-home-navigation.js?v=db20312acbed';
const projectCatalog=new URL('./labyrinth-projects.json',import.meta.url);
const readCatalog=url=>fetch(url).then(response=>response.ok?response.json():[]).catch(()=>[]);
const archiveCatalog=readCatalog(new URL('./labyrinth-archive-catalog.json',import.meta.url));
const archivePhotos={};
readCatalog(new URL('../../archive-photos/credits.json',import.meta.url)).then(photos=>Object.assign(archivePhotos,photos));
const globeProjects=await readCatalog(projectCatalog);
const homeProjectKey='labyrinth-home-project';
let activeProject;
try{activeProject=globeProjects.find(project=>project.id===sessionStorage.getItem(homeProjectKey));}catch{}
// New content scenes use the reference compositor, camera, frost, sound and transition pipeline.
export function createLabyrinthScenes({Base,Cubes,Cube,Opening,Entry,Background,Mesh,Material,Vector,Color,Points,Geometry,Attribute,ParticleVolume,Tween,geometry,textures,events,time,config}){
 const css=document.createElement('link');css.rel='stylesheet';css.href='/labyrinth/reference/igloo-complete/labyrinth-scenes.css?v=db20312acbed';document.head.append(css);
 const element=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 function destination(params,hash=''){
  const url=new URL('../../',import.meta.url);
  url.search=new URLSearchParams(params).toString();
  url.hash=hash;
  return url.href;
 }
 function rememberProject(place) {
  activeProject=globeProjects.find(item=>item.id===place.id);
  if(!activeProject)return;
  try{sessionStorage.setItem(homeProjectKey,activeProject.id);}catch{}
  dispatchEvent(new Event('labyrinth-home-project'));
 }
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 // Tint individual scene materials, never the shared compositor or the igloo.
 function sandMaterial(object){const m=object?.material;if(!m?.fragmentShader||m.userData.seabedMaterial||!m.fragmentShader.includes('vWorldPos'))return;m.userData.seabedMaterial=true;
  // Reuse the original baked occlusion, geometry, reveal and alpha. Replace
  // snow albedo before those operations, rather than tinting the final pixel.
  m.fragmentShader=m.fragmentShader.replace('vec3 color = terrainColor;','vec3 color = texture2D(tMap, vUv).rgb;').replace('vec3 color = texture2D(tMap, vUv).rgb;',`vec3 bakedSand = texture2D(tMap, vUv).rgb;
   float bakedShade = clamp(dot(bakedSand,vec3(.2126,.7152,.0722)),.0,1.);
   vec2 sandUV=vWorldPos.xz;
   float sandGrain=fract(sin(dot(floor(sandUV*320.),vec2(127.1,311.7)))*43758.5453);
   float grainVisibility=1.-smoothstep(.004,.03,length(fwidth(sandUV)));
   float ripplePhase=sandUV.x*9.+sin(sandUV.y*1.8)*.8;
   float ripple=sin(ripplePhase)*.014;
   // Multiplicative albedo retains the source texture's entire contrast range:
   // contact shadows remain dark instead of being lifted to flat beige.
   vec3 color=bakedSand*vec3(1.12,.85,.51);
   float grainLight=(sandGrain-.5)*.035*grainVisibility;
   color*=1.+ripple+grainLight;
   float causticA=sin(sandUV.x*2.8+sin(sandUV.y*3.1+time*.32));
   float causticB=sin(sandUV.y*3.7+sin(sandUV.x*2.5-time*.26));
   float caustic=pow(max(0.,1.-abs(causticA+causticB)*.65),14.);
   color+=vec3(.07,.095,.08)*caustic*bakedShade;
   float waterDepth=1.-exp(-length(vWorldPos-cameraPosition)*.013);
   color=mix(color,vec3(.008,.045,.16),waterDepth*.18);`)
   .replace('color += wind;','color += wind * .025;');m.needsUpdate=true;
 }
 function underwaterRelief(object){const m=object?.material;if(!m?.fragmentShader||m.userData.underwaterRelief)return;m.userData.underwaterRelief=true;
  // Preserve the original mountain texture and shading, with wavelength-
  // selective attenuation instead of the previous brightness-floor overlay.
  m.fragmentShader=m.fragmentShader.replace(/}\s*$/,`gl_FragColor.rgb*=vec3(.12,.43,.80);}`);m.needsUpdate=true;
 }
 function tintObject(object,hex,strength=.65){if(!object?.material)return;for(const material of Array.isArray(object.material)?object.material:[object.material]){if(material.userData?.elementTint){material.uniforms.elementTintStrength.value=strength;continue;}if(!material.fragmentShader?.includes('gl_FragColor'))continue;material.userData={...material.userData,elementTint:true};material.uniforms.elementTintStrength={value:strength};const c=new Color(hex).convertLinearToSRGB();material.fragmentShader='uniform float elementTintStrength;\n'+material.fragmentShader.replace(/}\s*$/,`float elementLuma=dot(gl_FragColor.rgb,vec3(.2126,.7152,.0722));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(${c.r.toFixed(5)},${c.g.toFixed(5)},${c.b.toFixed(5)})*(.68+elementLuma*.55),elementTintStrength);}`);material.needsUpdate=true;}}
 class PortalOpening extends Opening{
  constructor(options){super(options);installSceneScrollbar(options.mainController)}
  update(){super.update();for(const pass of this.composer?.passes||[]){if(pass.isIglooColorCorrectionPass&&pass.material?.uniforms?.uLUTIntensity)pass.material.uniforms.uLUTIntensity.value=0;}sandMaterial(this.igloobase?.mesh);const sky=this.sky?.mesh?.material;if(sky&&!sky.userData.oceanReference){sky.userData.oceanReference=true;sky.uniforms.uColor1.value.setRGB(.008,.095,.38);sky.uniforms.uColor2.value.setRGB(.002,.025,.17);sky.uniforms.uIntroColor.value.setRGB(.016,.231,.596);sky.fragmentShader=sky.fragmentShader.replace('float grad = (screenUv.x + screenUv.y) * 0.5;','float grad = clamp(screenUv.y * .85 + screenUv.x * .15, 0.0, 1.0);').replace('grad = pow(grad, 2.0);','grad = pow(grad, 1.15);').replace('vec3 color = mix(color2, color1, grad);','vec3 oceanMid = vec3(0.004, 0.055, 0.30); vec3 color = grad < .58 ? mix(color2, oceanMid, grad/.58) : mix(oceanMid, color1, (grad-.58)/.42);');sky.needsUpdate=true;}this.traverse(object=>{const name=(object.name||'').toLowerCase();if(/igloo|cage|outline|sky/.test(name))return;if(/ground|terrain|patch/.test(name))sandMaterial(object);else if(/mountain/.test(name))underwaterRelief(object);else if(/snow|smoke/.test(name))tintObject(object,'#3c8fc8',.2);});}
 }
 class AirEntry extends Entry{
  get isSceneVisible(){return super.isSceneVisible;}
  set isSceneVisible(value){
   super.isSceneVisible=value;
   if(!value&&this.workshopCaption)this.workshopCaption.hidden=true;
  }
  constructor(options){
   super(options);
   this.workshopAction=button('Workshop',()=>{
    if(homeNavigation.chapter==='workshop'){
     openHomeDestination(destination({view:'workshop',...(activeProject?{journey:activeProject.id}:{})}));
     return;
    }
    const link=config.links[this.containerparticles?.currentLink??0];
    if(link)window.open(link.url,'_blank')?.focus();
   });
   this.workshopCaption=overlay('lab-scene-caption');
   this.workshopCaption.append(sceneNumber(3),element('h2','','Get Elevated'),this.workshopAction);
   this.workshopAction.className='lab-scene-action';
   this.workshopAction.dataset.walkthrough='home-workshop';
  }
  update(){super.update();if(this.workshopCaption)this.workshopCaption.hidden=!this.isSceneVisible||networkOwnsHomepageOverlay(this.controller)||!(homeNavigation.chapter==='workshop'?this.progress>=.33&&this.progress<=.7:this.containerparticles?.UI?.bottom?.box?.visible)||this.controller?.isDetailOpen;const gold=smooth(.48,.64,this.progress);tintObject(this.lightroom?.mesh,'#8b5318',gold);tintObject(this.floor?.mesh,'#704519',gold);tintObject(this.ceilingsmoke?.mesh,'#93622b',gold);tintObject(this.groundsmoke?.mesh,'#a5752d',gold);const u=this.containerparticles?.mesh?.material?.uniforms;if(u?.uColorInitial){u.uColorInitial.value.set('#f1d998');u.uColorLight.value.set('#f5e5ad');u.uColorDark.value.set('#827044');u.uColorFast.value.set('#fff4cf');}}
 }
 function sceneNumber(number){const label=element('span','lab-scene-step',String(number));label.setAttribute('aria-label','Journey step '+number+' of 4');return label}
 function button(label,callback){const b=element('button','',label);b.type='button';b.addEventListener('click',e=>{e.stopPropagation();callback()});return b}
 function overlay(cls){const e=element('section',cls);e.hidden=true;document.body.append(e);for(const type of ['pointerdown','mousedown','touchstart'])e.addEventListener(type,event=>event.stopPropagation());return e}
 let openingGlobe;
 addEventListener('labyrinth-home-scene',()=>{
  if (!homeNavigation.active || !homeNavigation.project) return;
  const project=globeProjects.find(item=>item.id===homeNavigation.project);
  if (!project || activeProject?.id===project.id) return;
  const place=places.find(item=>item.id===project.id && item.category==='project');
  if (openingGlobe?.info && place && homeNavigation.chapter==='projects') openingGlobe.focusPlace(place);
  else rememberProject(project);
 });
 class Gallery extends Cubes {
  get isSceneVisible(){return super.isSceneVisible;}
  set isSceneVisible(value){
   super.isSceneVisible=value;
   if(!value&&this.controls)this.showControls(false);
  }
  constructor(options){
   super(options);
   this.height=1.8;
   this.initialScrollAutocenter=this.finalScrollAutocenter=.5;
   this.category='';
   this.slide=0;
   this.spread=0;
   this.page=0;
   this.selectedSlot=-1;
   this.options.verticalOffset=-2.875;
   this.makeControls();
  }
  createCube(options,index){
   const cube=new Cube(this,{index,scrollPosition:-5.75,centeredProgress:.5,...options});
   this.cubes.push(cube);
   const update=cube.update.bind(cube);
   cube.update=(...args)=>{
    const selected=this.selectedSlot===index;
    const scale=selected?1.7:1;
    cube.position.x=(index-this.slide)*(3.7-this.spread*1.45);
    if(this.selectedSlot!==-1&&!selected)cube.position.x+=Math.sign(index-this.selectedSlot)*.65;
    cube.scale.setScalar(cube.scale.x+(scale-cube.scale.x)*.18);
    update(...args);
    if(this.category||index!==0)cube.mouseFrost.interaction.disable();
   };
   return cube.ready;
  }
  makeControls(){
   this.controls=overlay('lab-gallery-controls lab-archive-finder');
   this.caption=overlay('lab-scene-caption lab-archive-caption');
   this.readingLink=element('a','lab-scene-action','Archive');
   this.readingLink.target='_top';
   this.caption.append(sceneNumber(2),element('h2','','Get Informed'),this.readingLink);
   const row=element('div','lab-gallery-row');
   row.setAttribute('role','group');
   row.setAttribute('aria-label','Find in Archive');
   this.tabs=finder.categories.map(([category,label])=>{
    const tab=button(label,()=>this.selectCategory(category));
    tab.dataset.category=category;
    tab.setAttribute('aria-pressed','false');
    row.append(tab);
    return tab;
   });
   this.paging=element('div','lab-ice-paging');
   this.paging.setAttribute('role','group');
   this.paging.setAttribute('aria-label','More Archive entries');
   this.backPage=button('‹',()=>this.setPage(this.page-1));
   this.backPage.setAttribute('aria-label','Previous entries');
   this.nextPage=button('›',()=>this.setPage(this.page+1));
   this.nextPage.setAttribute('aria-label','Next entries');
   this.paging.append(this.backPage,this.nextPage);
   this.controls.append(this.paging,row);

   this.ice=overlay('lab-ice-entries');
   this.ice.setAttribute('aria-label','Archive ice blocks');
   this.slots=Array.from({length:3},(_,index)=>{
    const slot=element('div','lab-ice-slot');
    slot.addEventListener('keydown',event=>{
     if(event.key==='Escape'&&this.selectedSlot===index){
      event.stopPropagation();
      this.backToEntries();
     }
    });
    slot.addEventListener('wheel',event=>event.stopPropagation(),{passive:true});
    this.ice.append(slot);
    return slot;
   });
   this.updateReadingLink();
   addEventListener('labyrinth-home-project',()=>{
    if(this.category)this.selectCategory(this.category,false);
    else this.updateReadingLink();
   });
   addEventListener('labyrinth-home-catalog',()=>{
    if(this.category && this.selectedSlot===-1){
     this.entries=finder.matches(this.category,'',activeProject);
     this.setPage(this.page);
    }
   });
  }
  updateReadingLink(){
   const context=activeProject?{journey:activeProject.id}:{};
   this.readingLink.href=destination({view:'archive',...context});
  }
  selectCategory(category,center=true){
   this.category=category;
   this.entries=finder.matches(category,'',activeProject);
   this.continuousScroll=true;
   if(center)this.controller.centerScroll(this.__top+(this.height-1)/2,.55);
   for(const tab of this.tabs)tab.setAttribute('aria-pressed',String(tab.dataset.category===category));
   this.setPage(0);
   this.updateReadingLink();
   events.emit('webgl_play_audio','ui-long');
  }
  setPage(page){
   this.page=page;
   this.selectedSlot=-1;
   this.visibleEntries=this.entries.slice(page*3,page*3+3);
   this.slots.forEach((slot,index)=>{
    const place=this.visibleEntries[index];
    slot.classList.remove('lab-ice-detail');
    slot.removeAttribute('role');
    slot.removeAttribute('aria-label');
    slot.replaceChildren();
    if(place){
     const open=button(place.name,()=>this.openEntry(index));
     open.className='lab-ice-name';
     slot.append(open);
    }
   });
   this.backPage.disabled=page===0;
   this.nextPage.disabled=(page+1)*3>=this.entries.length;
   this.showControls(this.active());
  }
  openEntry(index){
   this.selectedSlot=index;
   this.renderEntry(false);
   this.showControls(this.active());
   this.slots[index].querySelector('a,button')?.focus({preventScroll:true});
  }
  renderEntry(showMap){
   const index=this.selectedSlot;
   const place=this.visibleEntries[index];
   const slot=this.slots[index];
   slot.classList.add('lab-ice-detail');
   slot.setAttribute('role','region');
   const back=()=>this.backToEntries();
   if(showMap)return finder.location(slot,place,{
    onBack:()=>this.renderEntry(false).focus({preventScroll:true}),
    onClose:back,
    onGlobe:()=>{back();openingGlobe?.showArchiveLocation(place);},
   });
   return finder.overview(slot,place,{
    project:activeProject,onClose:back,
    onLocation:()=>this.renderEntry(true).focus({preventScroll:true}),
   });
  }
  backToEntries(){
   const index=this.selectedSlot;
   this.setPage(this.page);
   this.slots[index]?.querySelector('button')?.focus({preventScroll:true});
  }
  active(){
   return this.isSceneVisible&&this.progress>=.33&&this.progress<=.7&&!this.controller.isDetailOpen;
  }
  showControls(visible){
   this.caption.hidden=this.controls.hidden=!visible;
   const browsing=!!this.category;
   this.caption.dataset.browsing=String(browsing);
   this.ice.hidden=!visible||!browsing;
   this.paging.hidden=!browsing||this.entries.length<=3||this.selectedSlot!==-1;
   this.slots.forEach((slot,index)=>{
    slot.hidden=!this.visibleEntries?.[index]||(this.selectedSlot!==-1&&this.selectedSlot!==index);
   });
  }
  update(){
   this.spread+=((this.category?1:0)-this.spread)*.12;
   const center=this.selectedSlot<0?this.spread:this.selectedSlot;
   this.slide+=(center-this.slide)*.18;
   this.camera.initialPosition.z=5+this.spread*(innerWidth/innerHeight<1?5.8:3);
   super.update();
   if(this.category){
    this.textsGroup.visible=false;
    this.blurrytext.mesh.visible=false;
   }
   tintObject(this.bg?.mesh,'#64abd2',.8);
   this.traverse(object=>{if(/cube|frost/i.test(object.name||'')&&!/text|interior/i.test(object.name||''))tintObject(object,'#71b8e6',.55)});
   if(!this.controls)return;
   this.showControls(this.active());
   if(this.ice.hidden)return;
   this.cubes.forEach((cube,index)=>{
    const point=cube.position.clone().project(this.camera);
    const slot=this.slots[index];
    slot.style.left=(point.x*.5+.5)*innerWidth+'px';
    slot.style.top=(.5-point.y*.5)*innerHeight+'px';
   });
  }
  autoCenter(controller){controller.centerScroll(controller.scroll.y+(.5-this.progress)*(this.height+1),1.6);}
 }
 const places=[
 ...globeProjects.map(project=>({...project,region:project.place,text:project.summary,category:'project',kind:'Conservation effort'})),
 {name:'Eastern oyster',lat:38.76,lon:-76.29,kind:'Species',category:'species',entry:'SP-002',direct:true},
 {name:'Tangier Sound grass habitat',lat:38.07,lon:-76.035,kind:'Habitat',category:'region',entry:'HB-001',direct:true},
 {name:'Choptank mouth grass habitat',lat:38.745,lon:-76.30,kind:'Habitat',category:'region',entry:'HB-002',direct:true},
 {name:'Cambridge monitoring station',lat:38.5725,lon:-76.0617,kind:'Monitoring equipment',category:'item',entry:'AS-001',direct:true},
 {name:'Solomons Island monitoring station',lat:38.3172,lon:-76.4517,kind:'Monitoring equipment',category:'item',entry:'AS-002',direct:true},
  {name:'Blue crab',category:'species',entry:'SP-001',lat:37.8,lon:-76.2,kind:'Species · Movement map',text:'Global pathways, dated observations, population history and terrain.',link:'/labyrinth/?entry=SP-001#crab-category-transport',direct:true},
  {name:'Chesapeake Bay',lat:37.8,lon:-76.2,kind:'Estuary',text:'Open the existing regional terrain workspace and its source-backed records.',link:'/labyrinth/?entry=SP-001#crab-category-transport'},
  {name:'Amazon basin',lat:-3.4,lon:-62.2,kind:'Rainforest',text:'An illustrative regional viewpoint in South America. No live measurements are attached.'},
  {name:'Himalaya',lat:28,lon:86.9,kind:'Mountain range',text:'Explore the surface relief of the Himalayan region. Terrain relief is visually exaggerated.'},
  {name:'Sahara',lat:23.4,lon:13,kind:'Desert',text:'An illustrative viewpoint across North Africa’s desert environment.'},
  {name:'Great Barrier Reef',lat:-18.3,lon:147.7,kind:'Marine environment',text:'An illustrative viewpoint off northeastern Australia; not a live reef-condition layer.'},
  {name:'Yellowstone',lat:44.6,lon:-110.5,kind:'Volcanic landscape',text:'An illustrative viewpoint in the western United States.'},
  {name:'Iceland',lat:64.9,lon:-18.6,kind:'Island environment',text:'An illustrative North Atlantic viewpoint.'}
 ];
 archiveCatalog.then(records=>{
  places.push(...records.map(record=>({
   entry:record.id,name:record.name,category:record.category,region:record.scope,
   kind:record.status||record.tag,text:record.overview,reference:true,
   lat:record.location?.[0],lon:record.location?.[1],
  })));
  dispatchEvent(new Event('labyrinth-home-catalog'));
 });
 const finder=archiveFinderTools({element,button,destination,places,archivePhotos});
 const latlon=(lat,lon,r=2.04)=>new Vector(r*Math.cos(lat*Math.PI/180)*Math.cos(lon*Math.PI/180),r*Math.sin(lat*Math.PI/180),-r*Math.cos(lat*Math.PI/180)*Math.sin(lon*Math.PI/180));
 class Globe extends Base{
  get isSceneVisible(){return this._sceneVisible||false}set isSceneVisible(value){this._sceneVisible=value;if(!value&&this.ui){this.ui.hidden=true;this.interacting=false}}
  constructor(options){super({orbit:false});this.controller=options.mainController;this.height=1.8;this.progress=0;this.isSceneVisible=false;this.continuousScroll=true;this.yaw=0;this.pitch=.1;this.targetYaw=0;this.targetPitch=.1;this.distance=7.6;this.targetDistance=7.6;this.interacting=false;this.autoRotate=true;this.init()}
  async init(){this.camera.fov=40;this.camera.basePosition.set(0,0,7.6);this.camera.baseTarget.set(0,0,0);this.camera.displacement.position.set(0,0);this.camera.shake.setScalar(.003);this.camera.lerpPosition=.06;this.camera.updateProjectionMatrix();this.backgroundScene=new Background(this);await this.backgroundScene.ready;const earthBackdrop=this.backgroundScene.mesh?.material?.uniforms;if(earthBackdrop?.uColor1){earthBackdrop.uColor1.value.set('#102f20');earthBackdrop.uColor2.value.set('#06170e');}
   const shared=await createHomepageGlobe({Mesh,Material,Color,geometry,textures});this.earth=shared.earth;this.atmosphere=shared.atmosphere;this.add(this.earth);this.add(this.atmosphere);this.makeUI();this.bindInput();this.beforeRenderCbs.push(()=>this.update());this.isReady();
  }
  makeUI(){this.ui=overlay('lab-globe-ui');const title=element('header','lab-globe-heading');title.append(element('span','','WORLD MAP / Interactive Earth'),element('h2','','Explore the world.'));this.ui.append(title);const panel=element('div','lab-globe-panel');const categories=element('div','lab-globe-search-types');categories.setAttribute('role','group');categories.setAttribute('aria-label','Globe search category');this.searchCategory='region';for(const [id,text]of [['region','Find a region'],['species','Find a species'],['item','Find an item']]){const tab=button(text,()=>{this.searchCategory=id;this.search.value='';this.search.placeholder=text+'…';this.search.setAttribute('aria-label',text);for(const b of categories.children)b.setAttribute('aria-pressed',String(b===tab));this.renderResults();});tab.setAttribute('aria-pressed',String(id==='region'));categories.append(tab)}panel.append(categories);const label=element('label','','');this.search=element('input');this.search.type='search';this.search.placeholder='Find a region…';this.search.setAttribute('aria-label','Find a region');label.append(this.search);this.results=element('div','lab-globe-results');panel.append(label,this.results);this.ui.append(panel);this.search.oninput=()=>this.renderResults();this.renderResults();
   const toolbar=element('div','lab-globe-toolbar');toolbar.append(button('+',()=>this.zoom(-1)),button('−',()=>this.zoom(1)),button('Reset',()=>{this.targetDistance=7.6;this.targetYaw=0;this.targetPitch=.1;this.autoRotate=true;this.interacting=false;this.mode.textContent='Explore globe'}));this.mode=button('Explore globe',()=>{this.interacting=!this.interacting;this.mode.textContent=this.interacting?'Done exploring':'Explore globe'});this.mode.hidden=true;toolbar.append(button('Clouds',()=>{const u=this.earth.material.uniforms.showClouds;u.value=1-u.value}),button('Continue ↓',()=>{this.interacting=false;this.controller.centerScroll(this.__bottom+.4,1.5)}));this.ui.append(toolbar);this.info=element('aside','lab-globe-selection');this.ui.append(this.info);this.setInfo('Select a location','Drag to rotate Earth. Select a label to preview an entry. Scroll to continue; use + and − to zoom.');const attribution=element('p','lab-globe-attribution','Earth imagery: Three.js Earth example assets · relief exaggerated · locations are illustrative viewpoints, not live observations.');this.ui.append(attribution);
   this.pins=places.filter(place=>Number.isFinite(place.lat)&&Number.isFinite(place.lon)).map(place=>{const pin=button(place.name,()=>this.focusPlace(place));pin.className='lab-globe-pin';pin.dataset.category=place.category||'region';pin.setAttribute('aria-label','Select '+place.name);this.ui.append(pin);return {pin,place}});
  }
  renderResults(){this.results.replaceChildren();const found=places.filter(p=>(p.category||'region')===this.searchCategory).filter(p=>(p.name+' '+p.kind+' '+(p.region||'')+' '+(p.organization||'')).toLowerCase().includes(this.search.value.toLowerCase()));for(const place of found){const result=button(place.name,()=>this.focusPlace(place));result.dataset.category=place.category||'region';if(place.category==='project')result.append(element('small','lab-project-region',place.region));this.results.append(result);}if(!found.length)this.results.append(element('p','','No matching locations.'))}
  focusPlace(place){this.targetYaw=-Math.PI/2-place.lon*Math.PI/180;this.targetPitch=place.lat*Math.PI/180;this.targetDistance=5.4;this.autoRotate=false;let link;if(place.entry){const url=new URL('../../',import.meta.url);url.search='?entry='+encodeURIComponent(place.entry);url.hash=place.entry==='SP-001'?'crab-category-overview':'';link=url.href;}this.selectedPlace=place;this.info.dataset.category=place.category||'region';if(place.category==='project'){rememberProject(place);this.showProject(place);return;}this.setInfo(place.name,`${place.kind.replace(' · Movement map','')} · ${place.lat.toFixed(2)}°, ${place.lon.toFixed(2)}°\n${place.text||'Explore this archive entry, its context, media and source records.'}`,link);}
  setInfo(title,text,link){this.info.replaceChildren(element('span','lab-preview-label','ENTRY PREVIEW'),element('h3','',title),element('p','',text));const photo=link?archivePhotos[this.selectedPlace?.entry]:null;if(photo){const image=element('img','lab-entry-card-art');image.src=new URL('../../archive-photos/'+photo.file,import.meta.url).href;image.alt=photo.caption;const credit=element('a','lab-ice-photo-credit',photo.credit||'Image source');credit.href=photo.source;credit.target='_blank';credit.rel='noreferrer';this.info.prepend(image,credit);}if(link){const id=this.selectedPlace?.entry;const summary=this.selectedPlace?.reference?this.selectedPlace.text:id==='SP-001'?'Discover the blue crab’s biology, cultural significance and evolution. Explore interactive anatomy, movement and population maps, habitat research, artworks, videos and sounds across 13 connected sections. Compare dated records and follow the sources behind changes.':id==='SP-002'?'Explore this reef-building species through its biology, ecological role, recruitment and mortality records. Investigate seasonal activity, habitat connections and changes in monitoring results over time.':id?.startsWith('HB')?'Explore this underwater-grass habitat, its regional setting and connections to wildlife. Compare surveyed vegetation area through time, examine the mapped location and follow the monitoring sources and their coverage limits.':'Explore this NOAA monitoring station, its location and connected habitats. Review water temperature, water levels and historical measurements, with source dates and context beside the records.';this.info.append(element('p','lab-entry-card-summary',summary));const contents=element('div','lab-entry-card-contents');contents.append(element('span','','Inside this entry'),element('p','',id==='SP-001'?'Biology · Culture · 3D models · Maps · Research · Media':'Overview · Location · Monitoring history · Ecology · Sources'));this.info.append(contents);const a=element('a','','Open Overview ↗');a.href=link;a.target='_top';this.info.append(a)}this.info.append(button('Close preview',()=>{this.info.hidden=true}));}
  showProject(place){this.info.hidden=false;this.info.replaceChildren(element('span','lab-preview-label','CONSERVATION PROJECT'),element('h3','',place.name),element('p','lab-entry-card-meta',place.region+' · '+place.organization),element('p','lab-entry-card-summary',place.text),element('p','','Regional orientation marker only—not a project boundary, worksite or wildlife location.'));const overview=element('a','lab-project-overview','Project overview →');const url=new URL('../../',import.meta.url);url.search=homeNavigation.choosing?'?view=projects&start=1&interest='+encodeURIComponent(place.id):'?view=projects&project='+encodeURIComponent(place.id);overview.href=url.href;overview.target='_top';this.info.append(overview,element('small','','Source reviewed 3 November 2026'),button('Close preview',()=>{this.info.hidden=true}));}
  zoom(direction){this.targetDistance=Math.max(2.65,Math.min(10.5,this.targetDistance+direction*.65));this.autoRotate=false}
  active(){return this.isSceneVisible&&this.progress>.32&&this.progress<.72&&!this.controller.isDetailOpen}
  bindInput(){let drag=null;addEventListener('pointerdown',e=>{if(!this.active()||e.target.closest('button,a,input,summary,.lab-finder-results,.lab-globe-selection'))return;drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};this.autoRotate=false;e.stopImmediatePropagation()},true);addEventListener('pointermove',e=>{if(!drag)return;this.targetYaw+=(e.clientX-drag.x)*.006;this.targetPitch=Math.max(-1.45,Math.min(1.45,this.targetPitch+(e.clientY-drag.y)*.006));drag.x=e.clientX;drag.y=e.clientY;e.stopImmediatePropagation()},true);addEventListener('pointerup',e=>{if(!drag)return;const moved=Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY);drag=null;e.stopImmediatePropagation();if(moved<6)this.pick(e.clientX,e.clientY)},true);
   addEventListener('wheel',e=>{if(!this.isSceneVisible||this.controller.isDetailOpen||e.target.closest('.lab-finder-results,.lab-globe-selection'))return;e.preventDefault();e.stopImmediatePropagation();if(this.active()&&e.ctrlKey&&!e.target.closest('.lab-globe-panel')){this.targetDistance=Math.max(2.65,Math.min(10.5,this.targetDistance+e.deltaY*.003));this.autoRotate=false}else{const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);this.controller.moveHomepageScroll(delta*this.controller.scrollMultiplier);}},{capture:true,passive:false});
  }
  pick(x,y){const origin=new Vector().setFromMatrixPosition(this.camera.matrixWorld),dir=new Vector(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(this.camera).sub(origin).normalize(),b=origin.dot(dir),c=origin.lengthSq()-4.12,disc=b*b-c;if(disc<0)return;const p=origin.clone().addScaledVector(dir,-b-Math.sqrt(disc)).applyMatrix4(this.earth.matrixWorld.clone().invert()).normalize();const lat=Math.asin(p.y)*180/Math.PI,lon=Math.atan2(-p.z,p.x)*180/Math.PI;this.setInfo('Selected coordinates',`${lat.toFixed(3)}°, ${lon.toFixed(3)}°\nSurface selection. No live observation record is attached.`)}
  update(){if(!this.earth)return;const active=this.active();this.ui.hidden=!active;if(!active)this.interacting=false;if(this.autoRotate&&active)this.targetYaw+=.001;this.yaw+=(this.targetYaw-this.yaw)*.07;this.pitch+=(this.targetPitch-this.pitch)*.07;this.distance+=(this.targetDistance-this.distance)*.09;this.earth.rotation.set(this.pitch,this.yaw,0);this.earth.updateMatrixWorld();this.camera.basePosition.z=this.distance+(Math.abs(this.progress-.5)*2)**2*3;this.camera.zoom=Math.min(1,innerWidth/innerHeight*1.35);this.camera.updateProjectionMatrix();this.backgroundScene.update(this.progress);
   const occupied=[];for(const {pin,place}of this.pins){const point=latlon(place.lat,place.lon).applyMatrix4(this.earth.matrixWorld),view=new Vector().setFromMatrixPosition(this.camera.matrixWorld).sub(point);const front=point.dot(view)>0;point.project(this.camera);pin.hidden=!front||Math.abs(point.x)>1||Math.abs(point.y)>1;if(pin.hidden)continue;const x=(point.x*.5+.5)*innerWidth,y=(-point.y*.5+.5)*innerHeight;let labelY=y;const width=Math.max(110,pin.offsetWidth);for(let attempt=0;attempt<20&&occupied.some(p=>Math.abs(p.x-x)<(p.w+width)/2+8&&Math.abs(p.y-labelY)<30);attempt++)labelY=y+(attempt%2===0?1:-1)*Math.ceil((attempt+1)/2)*32;labelY=Math.max(190,Math.min(innerHeight-90,labelY));occupied.push({x,y:labelY,w:width});pin.style.left=x+'px';pin.style.top=labelY+'px';pin.style.setProperty('--pin-stem',Math.abs(labelY-y)+'px');pin.style.setProperty('--pin-direction',labelY>y?'-1':'1');}
  }
  autoCenter(){} // Earth never snaps back to the middle after a wheel/drag gesture.
 }
 class OpeningGlobe extends Globe{
  constructor(options){super(options);openingGlobe=this;this.initialScrollAutocenter=.15;this.finalScrollAutocenter=.5;this.introTL=Tween.timeline({paused:true});installSceneScrollbar(options.mainController)}
  async playInAnimation(){
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const surface=this.earth.material;surface.uniforms.uAssembly={value:reduced?1:0};
   surface.vertexShader='uniform float uAssembly;\n'+surface.vertexShader.replace('vec3 p=position+normal*texture2D(relief,uv).r*reliefScale;','vec2 cell=floor(uv*vec2(72.,36.));float seed=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);float settle=smoothstep(seed*.3,seed*.3+.7,uAssembly);vec3 p=position+normal*(texture2D(relief,uv).r*reliefScale+(1.-settle)*.65);');
   surface.fragmentShader='uniform float uAssembly;\n'+surface.fragmentShader.replace('gl_FragColor=vec4(c,1.);','vec2 cell=floor(vUv*vec2(72.,36.));float seed=fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453);float sweep=smoothstep(seed*.55,seed*.55+.3,uAssembly);float edge=sin(clamp(sweep,0.,1.)*3.14159);gl_FragColor=vec4(c+vec3(.35,.65,.8)*edge*.7,sweep);');surface.transparent=true;surface.needsUpdate=true;
   const wireMaterial=new Material({wireframe:true,transparent:true,depthWrite:false,uniforms:{uOpacity:{value:reduced?0:.65}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uOpacity;void main(){gl_FragColor=vec4(.62,.88,1.,uOpacity);}'});
   this.openingWire=new Mesh(this.earth.geometry,wireMaterial);this.openingWire.scale.setScalar(1.004);this.add(this.openingWire);
   events.emit('webgl_show_ui_intro');if(reduced){this.openingWire.visible=false;return;}
   this.openingCamera={distance:3.2};this.ui.style.opacity='0';
   this.introTL=Tween.timeline();this.introTL.fromTo(wireMaterial.uniforms.uOpacity,{value:0},{value:.75,duration:1.1},0).to(wireMaterial.uniforms.uOpacity,{value:1,duration:.08},1.05).to(wireMaterial.uniforms.uOpacity,{value:.55,duration:.18},1.13).to(surface.uniforms.uAssembly,{value:1,duration:3.1,ease:'power2.inOut'},1.1).to(wireMaterial.uniforms.uOpacity,{value:0,duration:1.2},3.9).to(this.openingCamera,{distance:0,duration:5.5,ease:'power2.inOut'},2).to(this.ui,{opacity:1,duration:1},4.5);await this.introTL;this.openingWire.visible=false;
  }
  update(){super.update();if(this.openingCamera)this.camera.basePosition.z+=this.openingCamera.distance;if(this.openingWire&&this.earth)this.openingWire.rotation.copy(this.earth.rotation);}
  active(){return this.isSceneVisible&&this.progress<.78&&!this.controller.isDetailOpen}
  makeUI() {
   super.makeUI();
   this.ui.classList.add('lab-opening-globe');
   const caption=element('div','lab-opening-caption lab-opening-caption-left');
   caption.append(element('p','','Choose a conservation project'));
   this.ui.append(caption,sceneNumber(1));
   this.ui.querySelector('.lab-globe-heading').remove();
   this.info.hidden=true;
   this.pins=this.pins.filter(({pin,place})=>{
    if(place.category==='project')return true;
    pin.remove();
    return false;
   });
   const panel=this.ui.querySelector('.lab-globe-panel');
   const tabs=this.ui.querySelector('.lab-globe-search-types');
   tabs.classList.add('lab-project-finder-launch');
   const choose=button('Find a project',()=>{
    this.search.value='';
    resultsPane.hidden=false;
    choose.setAttribute('aria-expanded','true');
    this.info.hidden=true;
    this.renderResults();
    this.search.focus({preventScroll:true});
   });
   choose.dataset.category='project';
   choose.setAttribute('aria-expanded','false');
   choose.setAttribute('aria-controls','lab-project-results');
   tabs.replaceChildren(choose);
   tabs.setAttribute('aria-label','Project finder');
   this.search.setAttribute('aria-label','Search projects');
   this.search.placeholder='Search projects…';
   const resultsPane=element('div','lab-finder-results');
   resultsPane.id='lab-project-results';
   resultsPane.setAttribute('role','region');
   resultsPane.setAttribute('aria-label','Project results');
   resultsPane.append(panel.querySelector('label'),this.results,button('Close results',()=>{
    resultsPane.hidden=true;
    choose.setAttribute('aria-expanded','false');
    this.info.hidden=true;
    choose.focus();
   }));
   resultsPane.hidden=true;
   this.ui.append(resultsPane);
   resultsPane.addEventListener('wheel',event=>event.stopPropagation(),{passive:true});
   const toolbar=this.ui.querySelector('.lab-globe-toolbar');
   const tools=element('details','lab-globe-tools');
   tools.append(element('summary','','Globe controls'));
   toolbar.parentNode.insertBefore(tools,toolbar);
   tools.append(toolbar);
   this.ui.querySelector('.lab-globe-attribution').textContent='Drag to rotate · Scroll to continue';
   const projectId=new URLSearchParams(location.search).get('project');
   const project=places.find(place=>place.category==='project'&&place.id===projectId);
   if(project)this.focusPlace(project);
  }
  renderResults() {
   finder.fillResults(this.results,'project',this.search.value,undefined,place=>{this.ui.querySelector('#lab-project-results').hidden=true;this.ui.querySelector('.lab-project-finder-launch button').setAttribute('aria-expanded','false');this.focusPlace(place);});
  }
  showArchiveLocation(place) {
   if(this.archivePin){
    this.archivePin.pin.remove();
    this.pins=this.pins.filter(pin=>pin!==this.archivePin);
   }
   const pin=button(place.name,()=>this.focusPlace(place));
   pin.className='lab-globe-pin';
   pin.dataset.category=place.category||'region';
   pin.setAttribute('aria-label','Map marker for '+place.name);
   this.archivePin={pin,place};
   this.pins.unshift(this.archivePin);
   this.ui.append(pin);
   this.focusPlace(place);
   this.info.hidden=true;
   this.controller.centerScroll(.15,1.25);
   pin.focus({preventScroll:true});
  }
    setInfo(title,text,link){super.setInfo(title,text,link);this.info.hidden=title==='Select a location';}
 }
 const Expedition=createExpeditionScene({Base,Background,Vector,Mesh,Material,Points,Geometry,Attribute,ParticleVolume,Tween,geometry,time,element,button,overlay,sceneNumber});
 return {igloo:OpeningGlobe,cubes:Gallery,entry:AirEntry,expedition:Expedition};
}
