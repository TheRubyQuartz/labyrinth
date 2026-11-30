export type ScenarioId = 'oyster' | 'bycatch' | 'water';
export type Action = {id:string;name:string;unit:string;target:number;cost:number;why:string};
export type Scenario = {id:ScenarioId;name:string;kicker:string;description:string;objective:string;budget:number;record:string;actions:Action[]};
export const scenarios:Scenario[] = [
 {id:'oyster',name:'Plan an oyster restoration pilot',kicker:'HABITAT / EASTERN OYSTER',description:'Balance site preparation, materials and follow-up visits for a small restoration exercise.',objective:'Fund the full work plan and keep follow-up monitoring in the schedule.',budget:6000,record:'SP-002',actions:[{id:'prep',name:'Site preparation',unit:'crew days',target:6,cost:300,why:'Prepare the site before materials are placed.'},{id:'material',name:'Restoration material',unit:'tonnes',target:20,cost:150,why:'Allocate the material needed for this fictional pilot.'},{id:'monitor',name:'Follow-up monitoring',unit:'visits',target:4,cost:200,why:'Keep a way to check what happened after the work.'}]},
 {id:'bycatch',name:'Design a lost fishing gear survey',kicker:'FIELDWORK / BLUE CRAB',description:'Coordinate survey time, gear recovery capacity and documentation without losing sight of the budget.',objective:'Cover the survey, recovery and evidence tasks as one complete plan.',budget:4000,record:'SP-001',actions:[{id:'survey',name:'Survey effort',unit:'boat days',target:4,cost:250,why:'Look for potential lost-gear locations in a training area.'},{id:'recovery',name:'Recovery capacity',unit:'gear units',target:24,cost:80,why:'Plan capacity rather than claiming that gear has been found or removed.'},{id:'record',name:'Documentation',unit:'work sessions',target:6,cost:150,why:'Record methods, decisions and uncertainty.'}]},
 {id:'water',name:'Build a water monitoring schedule',kicker:'OBSERVATION / CHESAPEAKE BAY',description:'Plan sampling visits, sample processing and instrument checks for a small monitoring exercise.',objective:'Maintain a balanced sampling plan, including the less visible quality checks.',budget:3000,record:'',actions:[{id:'visits',name:'Sampling visits',unit:'visits',target:6,cost:150,why:'Spread observations across a planned schedule.'},{id:'samples',name:'Sample processing',unit:'samples',target:12,cost:80,why:'Budget for processing as well as collecting samples.'},{id:'checks',name:'Instrument checks',unit:'sessions',target:3,cost:240,why:'Allow time for checking instruments and recording limitations.'}]}
];
export type Inputs={budget:number;disruption:number;units:number[];costs:number[]};
export type Result={cost:number;remaining:number;coverage:number;scheduledCoverage:number;complete:boolean;gaps:string[]};
export type Run={id:string;scenarioId:ScenarioId;name:string;created:string;inputs:Inputs};
export type Project={id:string;title:string;focus:string;description:string;needs:string;stage:'Planned'|'In progress'|'Complete';steps:boolean[];runId?:string};
export type Profile={name:string;role:string;interests:string};
export type Workspace={version:1;runs:Run[];projects:Project[];profile:Profile;notebook:string;discussion:string};
export const storageKey='labyrinth-conservation-workspace-v1';
export function initialInputs(s:Scenario):Inputs{return {budget:s.budget,disruption:0,units:s.actions.map(()=>0),costs:s.actions.map(a=>a.cost)}}
const number=(v:unknown,min:number,max:number,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
const text=(v:unknown,n:number)=>typeof v==='string'?v.slice(0,n):'';
export function normalizeInputs(s:Scenario,raw:unknown):Inputs{
 const x=(raw&&typeof raw==='object'?raw:{}) as Partial<Inputs>;
 return {budget:number(x.budget,0,1000000,s.budget),disruption:number(x.disruption,0,100,0),units:s.actions.map((a,i)=>Math.round(number(x.units?.[i],0,a.target*2,0))),costs:s.actions.map((a,i)=>number(x.costs?.[i],0,100000,a.cost))};
}
export function evaluate(s:Scenario,raw:Inputs):Result{
 const x=normalizeInputs(s,raw);const cost=s.actions.reduce((n,a,i)=>n+x.units[i]*x.costs[i],0);
 const coverage=s.actions.reduce((n,a,i)=>n+Math.min(1,x.units[i]/a.target),0)/s.actions.length*100;
 const scheduledCoverage=coverage*(1-x.disruption/100);
 const gaps=s.actions.flatMap((a,i)=>x.units[i]<a.target?[`${a.target-x.units[i]} more ${a.unit} for ${a.name.toLowerCase()}`]:[]);
 if(cost>x.budget)gaps.push('Reduce planned costs or increase available funding');
 if(x.disruption>0)gaps.push('Reserve time or capacity for the disrupted work');
 return {cost,remaining:x.budget-cost,coverage,scheduledCoverage,complete:coverage>=100&&cost<=x.budget&&x.disruption===0,gaps};
}
export function emptyWorkspace():Workspace{return {version:1,runs:[],projects:[],profile:{name:'',role:'',interests:''},notebook:'',discussion:''}}
export function decodeWorkspace(raw:string|null):Workspace{
 const empty=emptyWorkspace();if(!raw)return empty;
 try{
  const x=JSON.parse(raw);if(!x||x.version!==1)return empty;
  const runs:Run[]=(Array.isArray(x.runs)?x.runs:[]).slice(0,50).flatMap((r:any)=>{const s=scenarios.find(s=>s.id===r?.scenarioId);if(!s||!text(r.id,80))return [];return [{id:text(r.id,80),scenarioId:s.id,name:text(r.name,100)||s.name,created:text(r.created,50),inputs:normalizeInputs(s,r.inputs)}]});
  const projects:Project[]=(Array.isArray(x.projects)?x.projects:[]).slice(0,50).flatMap((p:any)=>!p||!text(p.id,80)||!text(p.title,120)?[]:[{id:text(p.id,80),title:text(p.title,120),focus:['Habitat','Fieldwork','Monitoring','Research'].includes(p.focus)?p.focus:'Research',description:text(p.description,2000),needs:text(p.needs,500),stage:['Planned','In progress','Complete'].includes(p.stage)?p.stage:'Planned',steps:[0,1,2].map(i=>p.steps?.[i]===true),...(text(p.runId,80)&&runs.some(r=>r.id===p.runId)?{runId:p.runId}:{})}]);
  return {version:1,runs,projects,profile:{name:text(x.profile?.name,100),role:text(x.profile?.role,120),interests:text(x.profile?.interests,300)},notebook:text(x.notebook,20000),discussion:text(x.discussion,10000)};
 }catch{return empty}
}
export function exportWorkspace(w:Workspace){return JSON.stringify({kind:'Labyrinth conservation workspace',exportedAt:new Date().toISOString(),...w},null,2)}
export const organizations=[
 {name:'Chesapeake Bay Foundation',kind:'Habitat',place:'Chesapeake Bay',description:'Conservation, restoration and environmental education across the Bay watershed.',url:'https://www.cbf.org/'},
 {name:'Maryland Department of Natural Resources',kind:'Fieldwork',place:'Maryland',description:'State natural-resource programs, fisheries information and conservation resources.',url:'https://dnr.maryland.gov/'},
 {name:'Virginia Institute of Marine Science',kind:'Research',place:'Virginia',description:'Marine science, estuary research and public educational resources.',url:'https://www.vims.edu/'},
 {name:'NOAA Chesapeake Bay Office',kind:'Monitoring',place:'Chesapeake Bay',description:'Bay science, habitat information and environmental observations.',url:'https://www.fisheries.noaa.gov/about/chesapeake-bay-office'}
];
