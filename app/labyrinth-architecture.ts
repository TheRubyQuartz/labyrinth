import type {VaultItem} from './personal-vault-model';

export type Pillar='network'|'workshop'|'archive';
export type Area='theology'|'ethics'|Pillar|'skills'|'appendix';
export type Stage='Prospective'|'Testing'|'Complete';
export type RecordKind='Devotion'|'Discernment'|'Relationship'|'Argument'|'Profile'|'Skill'|'Example'|'Project'|'Expedition'|'Discovery'|'Lesson'|'Occasion'|'Observation';
export type JourneyRecord={
 id:string; kind:RecordKind; pillar:Pillar|'theology'|'ethics'; title:string; date:string; subject:string; source:string; sourceLine?:number; sourceContext?:string; aim:string; evidence:string; next:string; stage:Stage; links:string[]; detail:string; created:number;
};
export type Progress={network:number|null;workshop:number|null;archive:number|null};
export type JourneyState={records:JourneyRecord[];steps:Record<string,boolean>;progress:Progress};
export const blankJourney:JourneyState={records:[],steps:{},progress:{network:null,workshop:null,archive:null}};
export const pillars=[
 {id:'network',name:'Network',purpose:'Influence',dimension:'Intimacy',virtue:'Love',questions:'Who · Why',guideline:'Inspirations',outcome:'Profiles',action:'Connect, understand and serve',href:'?view=influence'},
 {id:'workshop',name:'Workshop',purpose:'Training',dimension:'Hierarchy',virtue:'Hope',questions:'What · How',guideline:'Competencies',outcome:'Offshoots',action:'Learn, practice and create',href:'?view=training'},
 {id:'archive',name:'Archive',purpose:'Exploration',dimension:'Proximity',virtue:'Faith',questions:'When · Where',guideline:'Expeditions',outcome:'Occasions',action:'Investigate, experience and preserve',href:'?view=exploration'},
] as const;
export const domainGroups=[
 {name:'Tech',items:['Society','Graphics','Commerce','Manufacturing','Information','Vehicles','Electronics','Infrastructure']},
 {name:'Lives',items:['Athletics','Sculpting','Cuisine','Animation','Combat','Music','Healing','Fashion']},
 {name:'Worlds',items:['Nature','Simulations','Gaming','Theatrics','Bushcraft','Film','Extremes','Literature']},
] as const;
export const subjects:string[]=domainGroups.flatMap(g=>Array.from<string>(g.items));
export const portfolioPairs=[
 ['infrastructure','Infrastructure','Infrastructure','Electronics'],
 ['transport','Transport','Vehicles','Manufacturing'],
 ['graphics','Graphics','Graphics','Information'],
 ['community','Community','Society','Commerce'],
 ['health','Health','Healing','Cuisine'],
 ['athletics','Athletics','Athletics','Combat'],
 ['modeling','Modeling','Gaming','Sculpting'],
 ['art','Art','Animation','Fashion'],
 ['ecology','Ecology','Nature','Simulations'],
 ['emergencies','Emergencies','Bushcraft','Extremes'],
 ['production','Production','Film','Theatrics'],
 ['composition','Composition','Music','Literature'],
] as const;
export function portfolioFor(subject:string){return portfolioPairs.find(pair=>pair[2]===subject||pair[3]===subject);}
export const regions=['Mediterranean','Oceania','Asia','South America','Africa','Europe','North America','Ancestry'];
export const facets=['Characters','Devices','Settings'] as const;
export const workTypes=['Volunteering & Apprenticeships','Contracts & Trials','Commissions & Gigs'];
export const alignment=['Allies','Rivals','Unknowns'];
export const profileTypes=['Scholars','Warriors','Creatives'];
export const stageList:Stage[]=['Prospective','Testing','Complete'];
export const routeFor=(area:Area)=>area==='network'?'?view=influence':area==='workshop'?'?view=training':area==='archive'?'?view=exploration':area==='ethics'?'?view=discernment':area==='appendix'?'?view=appendix':area==='skills'?'?view=skills':'?view=theology';
export const kindsByArea:Record<Area,RecordKind[]>={
 theology:['Devotion'],ethics:['Discernment'],network:['Relationship','Profile','Argument'],workshop:['Skill','Example','Project'],archive:['Expedition','Discovery','Lesson','Occasion','Observation'],skills:['Skill'],appendix:[]
};
export const kindArea=(kind:RecordKind):JourneyRecord['pillar']=>kind==='Devotion'?'theology':kind==='Discernment'?'ethics':kindsByArea.network.includes(kind)?'network':kindsByArea.workshop.includes(kind)?'workshop':'archive';
const segments=(p:string)=>p.split('/');
const label=(p:string)=>segments(p).at(-1)?.replace(/\.md$/i,'')??p;
function clean(s:string){return s.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g,'$2').replace(/\[\[([^\]]+)\]\]/g,'$1').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/<[^>]*>/g,'').replace(/[*_=~`]/g,'').trim();}
export type SourceCategory={area:Area;collection:string;subcollection:string;kind:RecordKind|null};
export const journeyParallels=[
 {network:'Sources',workshop:'Material',archive:'Frontiers',alignment:'Unknowns',essence:'Extrication',domain:'Tech'},
 {network:'Steps',workshop:'Mystical',archive:'Fictions',alignment:'Allies',essence:'Emulation',domain:'Worlds'},
 {network:'Successes',workshop:'Metaphysical',archive:'Fables',alignment:'Rivals',essence:'Education',domain:'Lives'},
] as const;
export const coreLayers=['Theology','Goodness','Evil','Influence','Training','Exploration','Sources','Steps','Successes','Metaphysical','Material','Mystical','Fables','Frontiers','Fictions','Allies','Rivals','Unknowns','Education','Extrication','Emulation','Tech','Lives','Worlds'] as const;
export const pillarSections:Record<Pillar,readonly string[]>={network:['Inspirations','Beliefs','Sources','Steps','Successes','Allies','Rivals','Unknowns','Profiles'],workshop:['Competencies','Essences','Metaphysical','Material','Mystical','Education','Extrication','Emulation','Offshoots'],archive:['Expeditions','Discoveries','Fables','Frontiers','Fictions','Tech','Lives','Worlds','Occasions']};
export const sectionHeader:Record<Pillar,string>={network:'Beliefs',workshop:'Essences',archive:'Discoveries'};
export const privateExclusions=new Set(['Career.md','Edit Structures.md']);
export function classifySource(path:string):SourceCategory{
 const p=segments(path),root=p[0],sub=p[1]??'',leaf=p[2]??'',more=p[3]??'',last=p.at(-1)??'';
 const category=(area:Area,collection:string,subcollection:string,kind:RecordKind|null):SourceCategory=>({area,collection,subcollection,kind});
 if(root==='01 - Theology')return sub==='Goodness'||sub==='Evil'?category('ethics','Discernment',sub,'Discernment'):category('theology',sub==='Devotions'?'Devotions':'Theology',sub==='Devotions'?'Scripture study':'Foundation','Devotion');
 if(root==='02 - Guidelines'){
  if(sub==='Inspirations')return category('network','Inspirations',leaf==='Roles'?'Roles':'Inspirations','Profile');
  if(sub==='Competencies')return category('workshop','Competencies',leaf==='Abilities'?'Abilities':'Competencies','Skill');
  return category('archive','Expeditions',leaf==='Travels'?(more.endsWith('.md')?'Travels':more||'Travels'):'Expeditions','Expedition');
 }
 if(root==='03 - Relationships'){
  if(sub==='Arguments')return category('network','Beliefs','Arguments','Argument');
  if(sub==='Profiles')return category('network','Profiles',[leaf.replace(/^E[123] - /,''),more&&!more.endsWith('.md')?more:''].filter(Boolean).join(' / ')||'Profiles','Profile');
  if(leaf==='Beliefs')return category('network','Beliefs',alignment.includes(more)?more:'Beliefs','Relationship');
  return category('network','Beliefs',['Sources','Steps','Successes'].includes(leaf)?leaf:'Beliefs','Relationship');
 }
 if(root==='04 - Examples'){
  if(sub==='Offshoots')return category('workshop','Offshoots','Offshoots','Project');
  if(sub==='Gifts')return category('workshop','Essences','Gifts','Example');
  return category('workshop','Essences',leaf==='Essences'?(['Education','Extrication','Emulation'].includes(more)?more:'Essences'):(['Metaphysical','Material','Mystical'].includes(leaf)?leaf:'Essences'),'Example');
 }
 if(root==='05 - Journals'){
  if(sub==='Lessons')return category('archive','Discoveries',({Devices:'Tech',Characters:'Lives',Settings:'Worlds'} as Record<string,string>)[leaf]||'Discoveries','Lesson');
  if(sub==='Occasions')return category('archive','Occasions',({Continuous:'Prospective',Recurring:'Testing',Temporary:'Complete'} as Record<string,string>)[leaf]||'Occasions','Occasion');
  if(leaf==='Discoveries'){
   const skill=p[4];
   if(skill&&subjects.includes(skill)&&p.length>=6)return category('skills',more,skill,'Skill');
   return category('archive','Discoveries',['Tech','Lives','Worlds'].includes(more)?more:'Discoveries','Discovery');
  }
  return category('archive','Discoveries',['Fables','Frontiers','Fictions'].includes(leaf)?leaf:'Discoveries','Observation');
 }
 if(root==='06 - Networks')return category('appendix',sub==='Appendix'?leaf||'Tables':sub||'Other resources',leaf||sub,null);
 if(root==='07 - Workshops')return category('workshop','Offshoots',sub||'Offshoots','Project');
 if(root==='08 - Archives')return category('archive','Occasions',stageList.includes(sub as Stage)?sub:'Occasions','Observation');
 if(root==='Bible Questions.md')return category('theology','Devotions','Questions','Devotion');
 if(root==='US_Gov_Rankings.docx')return category('skills','Tech','Society','Skill');
 return category('appendix','Other resources','Attachments',null);
}
export type SourceLine={line:number;type:'blank'|'heading'|'table'|'list'|'text';text:string;links:string[]};
export type SourceDoc=SourceCategory&{path:string;title:string;lines:SourceLine[];headings:{line:number;level:number;title:string}[];steps:{line:number;text:string}[];tags:string[];date:string;status:string;linkCount:number;nonempty:number;bytes:number;search:string};
export function analyzeNote(item:VaultItem):SourceDoc{
 const headings:SourceDoc['headings']=[],steps:SourceDoc['steps']=[],tags:string[]=[];let date='',status='',linkCount=0,nonempty=0,inSteps=false;
 const rawLines=item.text?item.text.split(/\r?\n/):[];if(rawLines.at(-1)==='')rawLines.pop();
 const lines=rawLines.map((raw,index):SourceLine=>{
  const t=raw.trim(),n=index+1,links=[...t.matchAll(/\[\[([^\]]+)\]\]|https?:\/\/[^\s)\]<>]+/g)].map(m=>m[1]??m[0]);linkCount+=links.length;if(t)nonempty++;
  const h=t.match(/^(#{1,6})\s+(.+)/);
  const numbered=t.match(/^\d+[.)]\s+(.+)/);
  if(h){headings.push({line:n,level:h[1].length,title:clean(h[2])});inSteps=/steps|tutorial|planning|process/i.test(h[2]);}
  if(/^\*{0,2}steps\s*[-:]?/i.test(t))inSteps=true;
  if(t.startsWith('|')||/^\*{0,2}(issues|references|tutorials)\b/i.test(t))inSteps=false;
  if(inSteps&&numbered&&numbered[1].length<700)steps.push({line:n,text:clean(numbered[1])});
  if(/^tags\s*:/i.test(t))tags.push(...links);
  if(!date&&/^date\s*:/i.test(t))date=t.replace(/^date\s*:\s*/i,'');
  if(!status&&/^status\s*:/i.test(t))status=t.replace(/^status\s*:\s*/i,'');
  return {line:n,type:!t?'blank':h?'heading':t.startsWith('|')?'table':/^(?:[-*+]\s|\d+[.)]\s)/.test(t)?'list':'text',text:raw,links};
 });
 return {...classifySource(item.path),path:item.path,title:label(item.path),lines,headings,steps,tags,date,status,linkCount,nonempty,bytes:item.blob?.size??(item.text??'').length,search:(item.path+'\n'+(item.text??'')).toLowerCase()};
}
export function indexVault(items:VaultItem[]){return items.filter(i=>i.kind==='file'&&!privateExclusions.has(i.path)).map(analyzeNote);}
export type CatalogEntry={line:number;context:string;title:string;raw:string;links:string[];type:SourceLine['type']};
export function catalogEntries(doc:SourceDoc){
 const result:CatalogEntry[]=[],stack:{level:number;title:string}[]=[],byLine=new Map(doc.headings.map(h=>[h.line,h]));
 for(const line of doc.lines){
  const heading=byLine.get(line.line);
  if(heading){while(stack.length&&stack[stack.length-1].level>=heading.level)stack.pop();stack.push({level:heading.level,title:heading.title});continue;}
  const t=line.text.trim();if(!t||/^[-| :]+$/.test(t)||/^---$/.test(t)||/^\x60\x60\x60/.test(t))continue;
  const plain=clean(t.replace(/^\s*(?:[-*+]\s|\d+[.)]\s)/,'').replace(/^\|/,'').replace(/\|$/,''));
  if(!plain||plain.length<3)continue;
  const title=plain.length>120?plain.slice(0,117)+'…':plain;
  result.push({line:line.line,context:stack.map(s=>s.title).join(' / '),title,raw:t,links:line.links,type:line.type});
 }
 return result;
}
export function sourcesFor(docs:SourceDoc[],area:Area,collection?:string){return docs.filter(d=>d.area===area&&(!collection||collection===d.collection));}
export function subjectDoc(docs:SourceDoc[],subject:string){return docs.find(d=>d.area==='skills'&&d.subcollection===subject&&d.title.toLowerCase()===subject.toLowerCase());}
export function getBlock(doc:SourceDoc|undefined,heading:string){
 if(!doc)return [];
 const aliases:Record<string,string>={graphics:'designs',animation:'photography',literature:'stories'};
 const name=aliases[heading.toLowerCase()]??heading.toLowerCase();
 const start=doc.headings.find(h=>h.title.toLowerCase()===name);
 if(!start)return [];
 const end=doc.headings.find(h=>h.line>start.line&&h.level<=start.level)?.line??doc.lines.length+1;
 return doc.lines.filter(l=>l.line>start.line&&l.line<end);
}
export function issueTerms(doc:SourceDoc|undefined,subject:string){
 const line=getBlock(doc,subject).find(l=>l.text.includes('**Issues:**'));
 return line?[...new Set(line.text.replace(/^.*?\*\*Issues:\*\*/,'').replace(/\|.*$/,'').split(',').map(x=>clean(x)).filter(x=>x.length>1&&x.length<160))]:[];
}
export function weekdayTopic(doc:SourceDoc|undefined,day:string){
 const line=doc?.lines.find(l=>new RegExp('^\\*{0,2}'+day+'\\b','i').test(l.text.trim()));
 return line?clean(line.text).replace(new RegExp('^'+day+'\\s*[-:]?\\s*','i'),''):null;
}
export function newRecord(kind:RecordKind,partial:Partial<JourneyRecord>={}):JourneyRecord{
 const now=new Date();return {id:crypto.randomUUID(),kind,pillar:kindArea(kind),title:'',date:now.toLocaleDateString('en-CA'),subject:'',source:'',aim:'',evidence:'',next:'',stage:'Prospective',links:[],detail:'',created:Date.now(),...partial};
}
export function updateRecord(state:JourneyState,record:JourneyRecord):JourneyState{
 const records=state.records.filter(r=>r.id!==record.id);return {...state,records:[record,...records]};
}
export function stageRecord(state:JourneyState,id:string,stage:Stage):JourneyState{
 return {...state,records:state.records.map(r=>r.id===id?{...r,stage}:r)};
}
export function recordMetrics(state:JourneyState,pillar:Pillar){
 const records=state.records.filter(r=>r.pillar===pillar);
 return {records:records.length,complete:records.filter(r=>r.stage==='Complete').length,active:records.filter(r=>r.stage==='Testing').length};
}
export function normalizedState(raw:unknown):JourneyState{
 if(!raw||typeof raw!=='object')return blankJourney;
 const s=raw as Partial<JourneyState>;
 return {records:Array.isArray(s.records)?s.records.filter(r=>r&&typeof r.id==='string'&&typeof r.title==='string'&&stageList.includes(r.stage)):[],steps:s.steps&&typeof s.steps==='object'?s.steps:{},progress:{...blankJourney.progress,...s.progress}};
}

// Read DOCX document paragraphs locally; the original blob remains unchanged.
export async function hydrateSourceText(items:VaultItem[]):Promise<VaultItem[]>{
 return Promise.all(items.map(async item=>{
  if(item.kind!=='file'||item.text!==undefined||!item.blob||!/\.docx$/i.test(item.path))return item;
  try{
   const buffer=await item.blob.arrayBuffer(),v=new DataView(buffer),bytes=new Uint8Array(buffer),decoder=new TextDecoder();
   let end=buffer.byteLength-22;while(end>=Math.max(0,buffer.byteLength-65557)&&v.getUint32(end,true)!==0x06054b50)end--;
   if(end<0||v.getUint32(end,true)!==0x06054b50)return item;
   let offset=v.getUint32(end+16,true);const count=v.getUint16(end+10,true);const paragraphs:string[]=[];
   for(let i=0;i<count;i++){
    if(v.getUint32(offset,true)!==0x02014b50)break;
    const method=v.getUint16(offset+10,true),size=v.getUint32(offset+20,true),nameLength=v.getUint16(offset+28,true),extra=v.getUint16(offset+30,true),comment=v.getUint16(offset+32,true),local=v.getUint32(offset+42,true),name=decoder.decode(bytes.subarray(offset+46,offset+46+nameLength));
    offset+=46+nameLength+extra+comment;
    if(!/^word\/(?:document|footnotes|endnotes|comments|header\d+|footer\d+)\.xml$/.test(name))continue;
    const start=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),chunk=buffer.slice(start,start+size);
    const xml=method===0?decoder.decode(chunk):method===8?await new Response(new Blob([chunk]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():'';
    if(!xml)continue;
    const tree=new DOMParser().parseFromString(xml,'application/xml');
    for(const paragraph of Array.from(tree.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','p'))){paragraphs.push(Array.from(paragraph.getElementsByTagNameNS('http://schemas.openxmlformats.org/wordprocessingml/2006/main','t')).map(t=>t.textContent??'').join(''));}
   }
   return paragraphs.length?{...item,text:paragraphs.join('\n')}:item;
  }catch{return item;}
 }));
}
