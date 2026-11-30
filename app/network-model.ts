export type Identity={id:string;name:string;handle:string;kind:'Individual'|'Organization';bio:string;interests:string};
export type Post={id:string;author:string;text:string;created:string;photos:string[];video:string;alt:string;sample?:boolean};
export type Reply={id:string;post:string;text:string;created:string};
export type NetworkState={version:1;me:Identity;posts:Post[];replies:Reply[];following:string[];likes:string[];bookmarks:string[];reposts:string[];drafts:Record<string,string>};
export const people:Identity[]=[
 {id:'field-notes',name:'Avery Field',handle:'averyfield',kind:'Individual',bio:'Example profile for a field observer interested in marine life and clear research notes.',interests:'Fieldwork · Marine life'},
 {id:'coastal-lab',name:'Coastal Ecology Lab',handle:'coastalecology',kind:'Organization',bio:'Example organization showing how a conservation team can share questions, media and learning resources.',interests:'Research · Habitat'},
 {id:'habitat-studio',name:'Habitat Studio',handle:'habitatstudio',kind:'Organization',bio:'Example organization exploring environmental design and conservation training.',interests:'Restoration · Education'}
];
export function safeMediaUrl(v:unknown){if(typeof v!=='string')return '';try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
const clip=(v:unknown,n:number)=>typeof v==='string'?v.slice(0,n):'';
export function freshNetwork():NetworkState{return {version:1,me:{id:'me',name:'Your profile',handle:'you',kind:'Individual',bio:'',interests:''},posts:[],replies:[],following:[],likes:[],bookmarks:[],reposts:[],drafts:{}}}
export function parseNetwork(raw:string|null):NetworkState{
 const out=freshNetwork();if(!raw)return out;try{const x=JSON.parse(raw);if(!x||x.version!==1)return out;
 const me=x.me||{};out.me={id:'me',name:clip(me.name,60)||'Your profile',handle:clip(me.handle,30).replace(/[^a-zA-Z0-9_]/g,'')||'you',kind:me.kind==='Organization'?'Organization':'Individual',bio:clip(me.bio,300),interests:clip(me.interests,150)};
 out.posts=(Array.isArray(x.posts)?x.posts:[]).slice(0,150).flatMap((p:any)=>p&&clip(p.id,80)&&p.author==='me'?[{id:clip(p.id,80),author:'me',text:clip(p.text,280),created:clip(p.created,50),photos:(Array.isArray(p.photos)?p.photos:[]).map(safeMediaUrl).filter(Boolean).slice(0,4),video:safeMediaUrl(p.video),alt:clip(p.alt,300)}]:[]);
 out.replies=(Array.isArray(x.replies)?x.replies:[]).slice(0,500).flatMap((r:any)=>r&&clip(r.id,80)&&clip(r.post,80)&&clip(r.text,280)?[{id:clip(r.id,80),post:clip(r.post,80),text:clip(r.text,280),created:clip(r.created,50)}]:[]);
 for(const key of ['following','likes','bookmarks','reposts'] as const)out[key]=[...new Set((Array.isArray(x[key])?x[key]:[]).filter((v:any)=>typeof v==='string').slice(0,1000))] as string[];
 if(x.drafts&&typeof x.drafts==='object')for(const [k,v]of Object.entries(x.drafts).slice(0,30))out.drafts[k.slice(0,80)]=clip(v,2000);
 return out}catch{return out}
}
export function toggle(items:string[],id:string){return items.includes(id)?items.filter(x=>x!==id):[...items,id]}
export type SimulationInputs={population:number;capacity:number;growth:number;pressure:number;protection:number;habitat:number;years:number};
export const defaultSimulation:SimulationInputs={population:45,capacity:100,growth:25,pressure:20,protection:30,habitat:20,years:15};
export function simulate(raw:SimulationInputs){
 const val=(x:number,a:number,b:number,d:number)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):d;
 const x={population:val(raw.population,1,100,45),capacity:val(raw.capacity,20,200,100),growth:val(raw.growth,0,100,25),pressure:val(raw.pressure,0,100,20),protection:val(raw.protection,0,100,30),habitat:val(raw.habitat,0,100,20),years:Math.round(val(raw.years,1,30,15))};
 const capacity=x.capacity*(1+x.habitat/100),r=x.growth/100,loss=x.pressure/100*(1-x.protection/100);let population=x.population;const values=[population];
 for(let i=0;i<x.years;i++){population=Math.max(0,Math.min(capacity,population+r*population*(1-population/capacity)-loss*population));values.push(population)}
 return {values,capacity,loss,final:values.at(-1)!,change:(values.at(-1)!-x.population)/x.population*100};
}
export const lessons=[
 {id:'evidence',title:'Separate observation from inference',skill:'Evidence literacy',prompt:'A field team sees fewer crabs at one location on a single morning. What can it responsibly conclude?',options:['The whole Bay population has declined.','Fewer crabs were observed at that place and time.','The decline was caused by pollution.'],correct:1,feedback:'A local count is an observation. A regional trend or cause requires repeated, comparable observations and additional evidence.',next:'Write down location, time, conditions and sampling method before interpreting the result.'},
 {id:'sampling',title:'Design a fair comparison',skill:'Field methods',prompt:'You want to compare water conditions before and after a restoration intervention. Which plan is strongest?',options:['Use comparable sampling methods, repeated visits and a suitable comparison site.','Use one sunny-day reading after the work.','Change instruments and sampling locations each time.'],correct:0,feedback:'Comparable methods, repeated measurements and an appropriate comparison help distinguish a possible intervention effect from ordinary variation.',next:'Identify what you would hold consistent and what competing explanations you would check.'},
 {id:'model',title:'Know the limits of a simulator',skill:'Model interpretation',prompt:'The Workshop model rises after you increase protection. What does this demonstrate?',options:['This exact increase will happen in a real population.','The simulated result follows the model’s assumptions; field validation is still needed.','Protection has no cost or implementation barriers.'],correct:1,feedback:'A model explores consequences of assumptions. This simplified exercise does not include all species, environmental variation, enforcement constraints or real conservation costs.',next:'List at least two omitted factors that could change a real outcome.'}
];
