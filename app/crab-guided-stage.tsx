import {Children,Fragment,isValidElement,useEffect,useRef,useState} from 'react';
import type {ReactNode} from 'react';
import './crab-guided-stage.css';

const names:Record<string,string>={CrabReaderWorkspace:'Reading workspace',CrabOverviewHero:'Meet the blue crab',CrabRisks:'Risks and pressures',CrabWorldMap:'Global context',CrabNetworkPreview:'Community connections',CrabTestingPreview:'Workshop',CrabApparatus:'Research equipment',CrabSurveyDiagram:'Sampling in motion',CrabBodyInspector:'Inspect the body',CrabMoltRecords:'Follow the molt cycle',CrabMicroscopy:'Microscopy',ArchiveStudyTools:'Research tools',ChapterExperience:'Interactive exploration',CrabFieldObservation:'Field observations',CrabTopicAtlas:'Explore the relationships',CrabScreeningRoom:'Watch the films',CrabHabitatDiagram:'Habitat relationships',BlueFisheryTable:'Historical fisheries'};
function flatten(nodes:ReactNode):ReactNode[]{return Children.toArray(nodes).flatMap(node=>{if(!isValidElement(node))return [node];const p=node.props as {children?:ReactNode;className?:string};return node.type===Fragment||p.className==='crab-background-reading'?flatten(p.children):[node]})}
function text(node:ReactNode):string{if(typeof node==='string'||typeof node==='number')return String(node);if(!isValidElement(node))return '';return Children.toArray((node.props as {children?:ReactNode}).children).map(text).join(' ')}
function title(node:ReactNode,index:number):string{if(!isValidElement(node))return 'Introduction';const p=node.props as {children?:ReactNode;className?:string};const heading=Children.toArray(p.children).find(c=>isValidElement(c)&&typeof c.type==='string'&&/^h[1-6]$/.test(c.type));if(heading)return text(heading);if(typeof node.type==='function')return names[node.type.name]||'Explore this feature';if(p.className==='crab-tab-footer')return 'Questions, connections & sources';if(p.className==='overview-action-bar')return 'Explore related tools';if(typeof node.type==='string'&&/^h[1-6]$/.test(node.type))return text(node);return index===0?'Start here':'Explore this feature'}
export function CrabGuidedStage({children,label}:{children:ReactNode;label:string}){
 const nodes=flatten(children);const steps:{title:string;nodes:ReactNode[]}[]=[];
 nodes.forEach(node=>{if(isValidElement(node)&&typeof node.type==='string'&&['h3','p'].includes(node.type)){if(!steps.length)steps.push({title:'Introduction',nodes:[]});steps[steps.length-1].nodes.push(node)}else steps.push({title:title(node,steps.length),nodes:[node]})});
 const [active,setActive]=useState(0);const root=useRef<HTMLDivElement>(null);const current=Math.min(active,Math.max(0,steps.length-1));
 useEffect(()=>{const reveal=(event?:Event)=>{const target=(event?.type==='crab-navigate'||event?.type==='crab-belief-navigate')?(event as CustomEvent<string>).detail:decodeURIComponent(location.hash.slice(1));if(!target)return;const el=document.getElementById(target);if(!el||!root.current?.contains(el))return;const page=el.closest<HTMLElement>('[data-guided-step]');if(page)setActive(Number(page.dataset.guidedStep))};window.addEventListener('crab-belief-navigate',reveal);window.addEventListener('hashchange',reveal);window.addEventListener('crab-navigate',reveal);reveal();return()=>{window.removeEventListener('crab-belief-navigate',reveal);window.removeEventListener('hashchange',reveal);window.removeEventListener('crab-navigate',reveal)}},[]);
 useEffect(()=>{root.current?.querySelectorAll<HTMLMediaElement>('[hidden] video,[hidden] audio').forEach(m=>m.pause());window.dispatchEvent(new Event('resize'))},[current]);
 function go(index:number){setActive(index);root.current?.scrollIntoView({block:'start',behavior:'auto'})}
 if(!steps.length)return null;
 return <div ref={root} className="crab-guided-stage">
  {steps.length>1&&<nav className="crab-guided-navigation" aria-label={label}>
   <div><button disabled={!current} onClick={()=>go(current-1)} aria-label="Previous feature">←</button>
   <span aria-live="polite">{current+1} / {steps.length}</span>
   <button disabled={current===steps.length-1} onClick={()=>go(current+1)} aria-label="Next feature">→</button></div>
  </nav>}
  {steps.map((step,index)=><div key={index} data-guided-step={index} hidden={current!==index} className="crab-guided-page">{step.nodes}</div>)}
 </div>;
}