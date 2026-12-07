import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowLeft,ArrowRight,BookOpen,Check,Compass,Crosshair,Network,Pause,Wrench} from 'lucide-react';
import {stepsFor,type WalkthroughStep as Step} from './journey-walkthrough-steps';
import {navigateWalkthrough,newJourneyDraftKey,readWalkthrough,saveWalkthrough,walkthroughLocationChange,walkthroughRoute,walkthroughTaskComplete} from './journey-walkthrough-state';
import {profileStorage} from './journey-profile-storage';
import './journey-walkthrough.css';

const sections=[
  {name:'Projects',title:'Choose your Projects',icon:Compass},
  {name:'Archive',title:'Get Informed',icon:BookOpen},
  {name:'Workshop',title:'Get Elevated',icon:Wrench},
  {name:'Network',title:'Get Connected',icon:Network},
];
const workspaceLoaders:Record<string,()=>Promise<unknown>>={
  choose:()=>import('./conservation-journey'),
  project:()=>import('./conservation-journey'),
  archive:()=>import('./exploration'),
  entry:()=>import('./exploration'),
  workshop:()=>import('./workshop-intro'),
  skills:()=>import('./workshop-journey'),
  tree:()=>import('./workshop-journey'),
  classroom:()=>import('./workshop-course'),
  network:()=>import('./social-network'),
  collaborate:()=>import('./social-network'),
  progress:()=>import('./conservation-journey'),
};
function currentPage() {
  const params=new URLSearchParams(location.search);
  const view=params.get('view');
  if (params.has('entry')) return 'entry';
  if (view==='projects') return params.has('start')?'choose':params.has('project')?'project':'projects';
  if (view==='workshop') {
    if (params.get('stage')==='classroom') return 'classroom';
    if (params.has('lesson')) return 'tree';
    return params.get('stage')==='skills'?'skills':'workshop';
  }
  if (view==='social'||view==='network') return params.get('tab')==='collaborate'?'collaborate':'network';
  return view ?? 'home:'+(params.get('walkthroughScene') ?? 'projects');
}

type Highlight={left:number;top:number;width:number;height:number};
const findTarget=(document:Document,selector:string)=>selector.split(', ').flatMap(part=>
  [...document.querySelectorAll<HTMLElement>(part)]).find(element=>element.getClientRects().length>0);

export default function JourneyWalkthrough({profileId}:{profileId:string}) {
  const [state,setState]=useState(()=>readWalkthrough(profileId));
  const [highlight,setHighlight]=useState<Highlight>();
  const [targetReady,setTargetReady]=useState(false);
  const [canContinue,setCanContinue]=useState(false);
  const [refresh,setRefresh]=useState(0);
  const heading=useRef<HTMLHeadingElement>(null);
  const target=useRef<HTMLElement|null>(null);
  const advanceTask=useRef<()=>void>(()=>{});
  const reviewing=useRef<string>(undefined);
  const keepFocus=useRef<string>(undefined);
  const page=currentPage();
  const selectedSkill=page==='tree'||page==='classroom'?
    new URLSearchParams(location.search).get('lesson') ?? undefined:undefined;
  const steps=state?stepsFor({...state,skill:selectedSkill ?? state.skill}):[];
  const savedIndex=steps.findIndex(step=>step.id===state?.step);
  const savedStep=steps[savedIndex];
  const followingStep=steps[savedIndex+1];
  const reachedNextPage=!state?.paused && savedStep && savedStep.page!==page && followingStep?.page===page;
  const index=reachedNextPage?savedIndex+1:savedIndex;
  const step=steps[index];
  const next=steps[index+1];
  const active=!!step && !state?.paused && step.page===page;
  const paused=!!step && !active;

  useEffect(()=>{
    if (!state || !step || (state.step===step.id && (!active || !selectedSkill || state.skill===selectedSkill))) return;
    const updated={...state,step:step.id,skill:active?selectedSkill ?? state.skill:state.skill};
    saveWalkthrough(profileId,updated);
    setState(updated);
  },[state,step?.id,profileId,active,selectedSkill]);

  useEffect(()=>{
    function sync() { setState(readWalkthrough(profileId));setRefresh(value=>value+1); }
    addEventListener('pageshow',sync);
    addEventListener('popstate',sync);
    addEventListener(walkthroughRoute,sync);
    addEventListener(walkthroughLocationChange,sync);
    return ()=>{
      removeEventListener('pageshow',sync);
      removeEventListener('popstate',sync);
      removeEventListener(walkthroughRoute,sync);
      removeEventListener(walkthroughLocationChange,sync);
    };
  },[profileId]);

  useEffect(()=>{
    if (!active || !targetReady || !next) return;
    const load=workspaceLoaders[next.page];
    const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
    if (!load || connection?.saveData) return;
    const warm=()=>{void load().catch(()=>{});};
    if ('requestIdleCallback' in window) {
      const id=window.requestIdleCallback(warm);
      return ()=>window.cancelIdleCallback(id);
    }
    const id=setTimeout(warm,300);
    return ()=>clearTimeout(id);
  },[active,targetReady,next?.page]);

  useEffect(()=>{
    if (!active || !step) return;
    const preserveInput=keepFocus.current===step.id;
    if (!preserveInput) heading.current?.focus({preventScroll:true});
    let queued=0,scrolled=preserveInput,observedFrame:Document|null=null,completionTimer:number|undefined;
    const completion=step.completion;
    const observe={subtree:true,childList:true,attributes:true,attributeOldValue:true,
      attributeFilter:['hidden','aria-pressed','aria-current','disabled','data-scene-ready','data-home-active']};
    const changes=(records:MutationRecord[])=>records.some(record=>record.type==='childList' ||
      (record.target as Element).getAttribute(record.attributeName!)!==record.oldValue);
    const frameObserver=new MutationObserver(records=>{if (changes(records)) schedule();});
    function complete(delay=0,stillDone=()=>true) {
      window.clearTimeout(completionTimer);
      completionTimer=window.setTimeout(()=>{
        completionTimer=undefined;
        const current=readWalkthrough(profileId);
        if (current?.step===step?.id && !current?.paused && currentPage()===step?.page && stillDone()) {
          advanceTask.current();
        }
      },delay);
    }
    function interact(event:Event) {
      if (!completion || (completion.kind!=='input' && completion.kind!=='click' && completion.kind!=='change')) return;
      if (event.type!==completion.kind) return;
      const control=(event.target as HTMLElement|null)?.closest<HTMLElement>(completion.selector);
      if (!control || control.matches(':disabled')) return;
      if (completion.kind==='input') {
        complete(700,()=>control.isConnected && (completion.valid?.(control.ownerDocument)
          ?? Boolean((control as HTMLInputElement|HTMLTextAreaElement).value.trim())));
      } else {
        complete();
      }
    }
    function signal(event:Event) {
      if (completion?.kind==='signal' && (event as CustomEvent).detail===completion.task) complete();
    }
    function inputs(source:Document,attach:boolean) {
      for (const event of ['input','click','change']) {
        if (attach) source.addEventListener(event,interact,true);
        else source.removeEventListener(event,interact,true);
      }
    }
    function measure() {
      if (!step) return;
      const frame=step.frame?document.querySelector<HTMLIFrameElement>('main.ig-complete iframe'):null;
      const source=step.frame?frame?.contentDocument:document;
      if (frame && source && source!==observedFrame && source.body) {
        if (observedFrame) inputs(observedFrame,false);
        observedFrame=source;
        inputs(source,true);
        frameObserver.disconnect();
        frameObserver.observe(source.body,observe);
      }
      if (source && completion?.kind==='visible' && reviewing.current!==step.id &&
        completionTimer===undefined && findTarget(source,completion.selector)) {
        complete(0,()=>Boolean(findTarget(source,completion.selector)));
      }
      const node=source?findTarget(source,step.target):undefined;
      target.current=node??null;
      setTargetReady(Boolean(node));
      const setup=document.querySelector<HTMLButtonElement>('[data-walkthrough="save-projects"]');
      setCanContinue(Boolean(setup && !setup.disabled));
      if (!node) {setHighlight(undefined);return;}
      if (!scrolled && !frame) {
        scrolled=true;
        node.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
      }
      const rect=node.getBoundingClientRect(),offset=frame?.getBoundingClientRect();
      const left=Math.max(5,offset?.left??0,rect.left+(offset?.left??0)-6);
      const top=Math.max(5,offset?.top??0,rect.top+(offset?.top??0)-6);
      const width=Math.min(innerWidth-5,offset?.right??innerWidth,rect.right+(offset?.left??0)+6)-left;
      const height=Math.min(innerHeight-5,offset?.bottom??innerHeight,rect.bottom+(offset?.top??0)+6)-top;
      const value=width>Math.min(rect.width*.45,45)&&height>Math.min(rect.height*.45,18)?{left,top,width,height}:undefined;
      setHighlight(previous=>previous?.left===value?.left&&previous?.top===value?.top&&
        previous?.width===value?.width&&previous?.height===value?.height?previous:value);
    }
    function schedule() {cancelAnimationFrame(queued);queued=requestAnimationFrame(measure);}
    const observer=new MutationObserver(records=>{if (changes(records)) schedule();});
    const root=document.getElementById('root');
    if (root) observer.observe(root,observe);
    const frame=document.querySelector<HTMLIFrameElement>('main.ig-complete iframe');
    if (step.frame) frame?.addEventListener('load',schedule);
    else inputs(document,true);
    addEventListener(walkthroughTaskComplete,signal);
    // Ice controls follow the animated blocks through position changes without DOM mutations.
    const positions=step.id==='archive-ice'||step.id==='archive-preview'?window.setInterval(schedule,120):undefined;
    addEventListener('resize',schedule);
    addEventListener('scroll',schedule,true);
    schedule();
    return ()=>{
      target.current=null;
      setHighlight(undefined);
      setTargetReady(false);
      observer.disconnect();
      frameObserver.disconnect();
      inputs(document,false);
      if (observedFrame) inputs(observedFrame,false);
      removeEventListener(walkthroughTaskComplete,signal);
      frame?.removeEventListener('load',schedule);
      clearInterval(positions);
      clearTimeout(completionTimer);
      cancelAnimationFrame(queued);
      removeEventListener('resize',schedule);
      removeEventListener('scroll',schedule,true);
    };
  },[active,step?.id,step?.target,refresh,profileId]);

  if (!state || !step) return null;
  function move(next:Step,review=false) {
    reviewing.current=review?next.id:undefined;
    const updated={...state!,step:next.id,paused:false};
    saveWalkthrough(profileId,updated);
    setState(updated);
    if (next.page!==currentPage()) navigateWalkthrough(next.href);
  }
  function end(finish:boolean) {
    saveWalkthrough(profileId,null);
    if (state?.choosing && state.project) {
      try { profileStorage.setItem(newJourneyDraftKey,'null'); }
      catch { /* Journey work is already saved independently of the draft. */ }
    }
    setState(null);
    const destination='?view=progress'+(state?.project?'&project='+encodeURIComponent(state.project):'');
    if (finish && location.search!==destination) navigateWalkthrough(destination);
  }
  function pause() {
    const updated={...state!,paused:true};
    saveWalkthrough(profileId,updated);
    setState(updated);
  }
  function advance() {
    if (step.id==='choose') {
      const save=document.querySelector<HTMLButtonElement>('[data-walkthrough="save-projects"]:enabled');
      if (save) save.click();
      else {
        const selectProjects=steps.find(item=>item.id==='choose-cards');
        if (selectProjects) move(selectProjects);
      }
    } else if (steps[index+1]) move(steps[index+1]);
    else end(true);
  }
  advanceTask.current=()=>{
    const focused=document.activeElement;
    if (next && next.page===page && focused?.matches('input,textarea,iframe')) keepFocus.current=next.id;
    else keepFocus.current=undefined;
    advance();
  };

  const panelOnTop=Boolean(highlight && highlight.top+highlight.height/2>(innerHeight+70)/2);
  const panelOnRight=Boolean(highlight && innerWidth>=780 && highlight.left+highlight.width/2<innerWidth*.5);
  const advanceLabel=step.id==='choose'?(canContinue?'Start journeys':'Choose a project'):step.nextLabel ??
    (next?(step.completion?'Skip step':'Next'):'Finish walkthrough');
  return createPortal(paused?<aside className="jw-resume" aria-label="Paused walkthrough">
    <button type="button" onClick={()=>move(step)}><Compass size={17}/> Resume walkthrough</button>
    <button type="button" onClick={()=>end(false)}>End</button>
  </aside>:<>
    {highlight && <div className="jw-highlight" aria-hidden="true" style={highlight}/>}
    <aside className="jw-coach" data-top={panelOnTop} data-right={panelOnRight} aria-labelledby="jw-coach-title"
      onKeyDown={event=>{if (event.key==='Escape') {event.stopPropagation();pause();}}}>
      <header><span>Journey walkthrough</span><span>{index+1} of {steps.length}</span>
        <button type="button" aria-label="Pause walkthrough" onClick={pause}><Pause size={16}/></button>
      </header>
      <ol className="jw-sections" aria-label="Journey sections">
        {sections.map(({name,title,icon:Icon},position)=>{
          const first=steps.find(item=>item.section===position);
          return <li key={name} data-status={position<step.section?'visited':position===step.section?'current':'ahead'}>
            <button type="button" title={title} aria-label={name+' walkthrough steps'}
              aria-current={position===step.section?'step':undefined}
              disabled={!first || (state.choosing&&!state.project&&position>0)}
              onClick={()=>{if (first) move(first,position<=step.section);}}>
              {position<step.section?<Check size={14}/>:<Icon size={14}/>}<span>{name}</span>
            </button>
          </li>;
        })}
      </ol>
      <div className="jw-copy" key={step.id}>
        <h2 id="jw-coach-title" ref={heading} tabIndex={-1} aria-live="polite">{step.title}</h2>
        <p>{step.id==='choose'&&!canContinue?'Select at least one project before saving.':step.task}</p>
        {step.result && <p className="jw-result">{step.result}</p>}
      </div>
      {step.frame && !targetReady && <p className="jw-scene-status" role="status">
        {document.querySelector('main.ig-complete[data-scene-ready=true]')?'Scroll to find the highlighted scene.':'Loading the live scene…'}
      </p>}
      <div className="jw-actions">
        <button type="button" className="jw-quiet" onClick={()=>end(false)}>Skip tour</button>
        {index>0 && <button type="button" className="jw-back" aria-label="Back" onClick={()=>move(steps[index-1],true)}><ArrowLeft size={17}/></button>}
        {targetReady && <button type="button" className="jw-focus" aria-label="Focus highlighted control" title="Focus highlighted control" onClick={()=>{
          const node=target.current;
          if (!node) return;
          node.scrollIntoView({block:'center',inline:'nearest'});
          const control=node.matches('a,button,input,textarea,select')?node:node.querySelector<HTMLElement>('a,button,input,textarea,select');
          control?.focus({preventScroll:true});
        }}><Crosshair size={17}/></button>}
        <button type="button" className="jw-next" title={next?.title} onClick={advance}>
          {advanceLabel} <ArrowRight size={16}/>
        </button>
      </div>
    </aside>
  </>,document.body);
}
