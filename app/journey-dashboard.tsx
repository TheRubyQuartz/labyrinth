import {useId, useRef, useState, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Compass, Network, Plus, Wrench, X} from 'lucide-react';
import type {JourneyProfile, Project} from './conservation-journey-data';
import {getJourneySummary, progressHref} from './journey-summary';
import {projectOverviews} from './project-overviews';
import {ProfileDetails, ProfileIntro, ProfileRail, type EditProfile} from './journey-profile';
import projectPhotos from '../public/project-photos/credits.json';
import './journey-dashboard.css';

const icons = [Compass, BookOpen, Wrench, Network];
type Summary = ReturnType<typeof getJourneySummary>;

const photos: Record<string,{file:string}> = projectPhotos;
const activityDates = [
  ['learned','Reading recorded'],
  ['practiceDone','Practice recorded'],
  ['briefSaved','Brief saved'],
  ['contacted','Outreach recorded'],
] as const;

function ProjectImage({project}: {project:Project}) {
  return photos[project.id]
    ? <img className="jd-photo" src={import.meta.env.BASE_URL+'project-photos/'+photos[project.id].file} alt="" loading="lazy"/>
    : null;
}

function Milestones({steps,selected,onSelect}: {steps:Summary['steps'];selected?:number;onSelect:(index:number)=>void}) {
  const next=steps.findIndex(step=>!step.done);
  return <ol className="jd-track" aria-label="Journey milestones">
    {steps.map((step,index)=>{
      const Icon=icons[index];
      return <li key={step.label} data-done={step.done} data-next={index===next}>
        <button type="button" aria-pressed={selected===index} aria-label={step.label + ': ' + step.status} onClick={()=>onSelect(index)}>
          <span className="jd-node">{step.done?<Check size={15}/>:<Icon size={15}/>}</span>
          <strong>{step.label}</strong>
        </button>
      </li>;
    })}
  </ol>;
}

function JourneyCard({project,summary,detail=false,onMarkRead}: {
  project:Project;summary:Summary;detail?:boolean;onMarkRead:(id:string)=>void;
}) {
  const {steps} = summary;
  const [stage,setStage] = useState<number>();
  const focusPanel = useRef<HTMLDivElement>(null);
  const count=steps.filter(step=>step.done).length;
  const next=steps.findIndex(step=>!step.done);
  function selectStage(index:number|undefined) {
    setStage(index);
    if (index!==undefined) requestAnimationFrame(()=>focusPanel.current?.scrollIntoView({block:'nearest'}));
  }
  return <article className="jd-journey" id={'journey-card-'+project.id}>
    <div className="jd-cover">
      <ProjectImage project={project}/>
      <div className="jd-cover-title"><p>{project.place}</p>
        {!detail && <h2>{project.name}</h2>}
        <p className="jd-project-summary">{project.summary}</p>
        <button type="button" className="jd-project-link" aria-expanded={stage===0} onClick={()=>selectStage(stage===0 ? undefined : 0)}>
          Project details <ChevronDown size={14}/>
        </button>
      </div>
      <span className="jd-stage-count">{count}/{steps.length} stages</span>
    </div>
    <div className="jd-journey-status">
      <Milestones steps={steps} selected={stage} onSelect={index=>selectStage(stage===index ? undefined : index)}/>
      <div className="jd-journey-action">{next>=0
        ? <button type="button" onClick={()=>selectStage(next)}>Review {steps[next].label}<ChevronDown size={16}/></button>
        : <span><Check size={17}/> All stages recorded</span>}
      </div>
    </div>
    <div ref={focusPanel}>
      <JourneyContents summary={summary} project={project} stage={stage} onStage={selectStage} onMarkRead={onMarkRead}/>
    </div>
  </article>;
}

type DetailItem = {id:string;name:string;note?:string;body?:ReactNode;href?:string;link?:string};

function JourneyContents({summary,project,stage,onStage,onMarkRead}: {
  summary:Summary;project?:Project;stage?:number;onStage?:(stage:number|undefined)=>void;onMarkRead?:(id:string)=>void;
}) {
  const {steps,entries,skills,posts,reposts,work,followed,orgs,guided,feedHref,collaborationHref} = summary;
  const panelId = useId();
  const [localStage,setLocalStage] = useState<number>();
  const [itemId,setItemId] = useState<string>();
  const panel=useRef<HTMLElement>(null);
  const opener=useRef<HTMLElement>(null);
  const activeStage=onStage ? stage : localStage;
  const selectStage=onStage ?? setLocalStage;
  const archive:DetailItem[] = entries.map(({id,name,entry,href})=>({
    id,name,href,link:'Open full Archive entry',note:entry?.type,
    body:entry ? <><p>{entry.desc}</p>
      {entry.observation?.value != null && <p><strong>{entry.metric} {entry.unit}</strong> · <time dateTime={entry.observation.date}>{entry.observation.date}</time> · {entry.status}</p>}
      <p>{entry.note}</p></> : undefined,
  }));
  const workshop:DetailItem[] = [
    ...(guided.practiceDone ? [{id:'practice',name:'Project practice',note:'Recorded',body:guided.practice,href:steps[2].href,link:'Open Workshop'}] : []),
    ...skills.map(skill=>({id:skill.id,name:skill.name,note:skill.done+'/'+skill.total+' areas'+(skill.classroom ? ' · Classroom applied' : ''),
      body:<><progress value={skill.done} max={skill.total} aria-label={skill.name+' progress'}/><p>{skill.application}</p></>,href:skill.href,link:'Open skill tree'})),
  ];
  const connections:DetailItem[] = [
    ...orgs.map(org=>({id:'org-'+org.name,name:org.name,note:'Saved organization',body:<><p>{org.description}</p><p>{org.place} · {org.kind}</p></>})),
    ...followed.map(person=>({id:person.id,name:person.name,href:feedHref,note:'Example '+person.kind.toLowerCase(),body:<><p>{person.bio}</p><p>{person.interests}</p></>})),
    ...work.map(item=>({id:'work-'+item.id,name:item.title,href:'?view=progress#profile-portfolio',link:'Open Portfolio',note:item.stage,body:<><p>{item.description}</p>{item.needs && <p><strong>Needs</strong> {item.needs}</p>}</>})),
    ...(guided.briefSaved || guided.contacted ? [{id:'brief',name:'Project brief',href:collaborationHref,link:'Open collaboration',note:guided.contacted?'Outreach recorded':'Draft saved',body:guided.plan}] : []),
    ...posts.map(post=>({id:'post-'+post.id,name:post.text ? post.text.slice(0,72)+(post.text.length>72?'…':'') : post.alt || 'Media post',
      href:feedHref,note:'Device post',body:<><p>{post.text || post.alt}</p>{post.photos.map(url=><img key={url} src={url} alt={post.alt} loading="lazy"/>)}</>})),
    ...reposts.map(post=>({id:'repost-'+post.id,name:post.name,href:feedHref,note:'Reposted'})),
  ];
  const lists = [[],archive,workshop,connections];
  const empty = ['', 'No saved entries.', 'No skills started.', 'No linked activity.'];
  const current = activeStage===undefined ? undefined : steps[activeStage];
  const items = activeStage===undefined ? [] : lists[activeStage];
  const item = items.find(entry=>entry.id===itemId);
  const overview=project && projectOverviews[project.id];

  function reveal(index:number,id?:string,trigger?:HTMLElement) {
    opener.current=trigger ?? null;
    setItemId(id);
    selectStage(index);
    requestAnimationFrame(()=>panel.current?.focus({preventScroll:true}));
  }

  return <>
    <div className="jd-grid">
      {[1,2,3].map(index=>{
        const Icon=icons[index], step=steps[index], list=lists[index];
        return <section className="jd-step" aria-label={step.label} key={step.label}>
          <header><div className="jd-step-icon"><Icon size={19}/></div>
            <div><h3>{step.label}</h3>{(list.length>0 || step.done) && <p>{step.status}</p>}</div>
            <button type="button" className="jd-icon" aria-label={'Review '+step.label} aria-controls={panelId}
              aria-expanded={activeStage===index} onClick={event=>reveal(index,undefined,event.currentTarget)}><ChevronDown size={17}/></button>
          </header>
          {list.length ? <ul className="jd-list">{list.slice(0,3).map(entry=><li key={entry.id}>
            <button type="button" aria-controls={panelId} aria-pressed={activeStage===index && itemId===entry.id}
              onClick={event=>reveal(index,entry.id,event.currentTarget)}>{entry.name}</button>
            {entry.note && <small>{entry.note}</small>}
          </li>)}</ul> : <p className="jd-empty">{empty[index]}</p>}
          {list.length>3 && <button type="button" className="jd-more" onClick={event=>reveal(index,undefined,event.currentTarget)}>Show all {list.length} <ChevronDown size={13}/></button>}
        </section>;
      })}
    </div>
    {current && <section ref={panel} id={panelId} className="jd-inspector" aria-label={current.label+' details'} tabIndex={-1}>
      <header><h3>{current.label}</h3><button type="button" className="jd-icon" aria-label="Close details" onClick={()=>{
        selectStage(undefined); setItemId(undefined); opener.current?.focus();
      }}><X size={18}/></button></header>
      {activeStage===0 && project && <><p>{overview?.focus ?? project.summary}</p>
        <dl><div><dt>Location</dt><dd>{project.place}</dd></div><div><dt>Organization</dt><dd>{project.organization}</dd></div></dl></>}
      {activeStage===1 && guided.learned && <p>Reading recorded <time dateTime={guided.learned}>{new Date(guided.learned).toLocaleDateString()}</time></p>}
      {activeStage===1 && !guided.learned && project && onMarkRead && <button className="jd-more" type="button"
        onClick={()=>onMarkRead(project.id)}>Mark project reading complete <Check size={15}/></button>}
      {activeStage!==0 && (items.length ? <div className="jd-records">{items.map(entry=><details key={entry.id} open={item?.id===entry.id || undefined} name={panelId}>
        <summary><strong>{entry.name}</strong>{entry.note && <small>{entry.note}</small>}</summary>
        <div>{entry.body}{entry.href && <a className="jd-more" href={entry.href}>{entry.link ?? 'Open in Network'} <ArrowRight size={14}/></a>}</div>
      </details>)}</div> : <p>{empty[activeStage ?? 0]}</p>)}
      <a className="jd-more" href={current.href}>{['Open full project overview','Open Archive','Open Workshop','Open Network'][activeStage ?? 0]} <ArrowRight size={14}/></a>
    </section>}
  </>;
}

export default function JourneyDashboard({profile, project, onEdit,onMarkRead}: {
  profile:JourneyProfile;project?:Project;onEdit:EditProfile;onMarkRead:(id:string)=>void;
}) {
  const summary = getJourneySummary(profile, project);
  const {steps, projectsStarted} = summary;
  const [journeyFilter,setJourneyFilter]=useState<'all'|'active'|'complete'>('all');
  const [stageFilter,setStageFilter]=useState<number|null>(null);
  const [,refreshProfile]=useState(0);
  const journeys=project?[]:projectsStarted.map(item=>({item,summary:getJourneySummary(profile,item)}));
  const visible=journeys.filter(({summary:{steps:track}})=>
    (journeyFilter==='all'||track.every(step=>step.done)===(journeyFilter==='complete'))
    &&(stageFilter===null||!track[stageFilter].done));
  const recent=(project?[project]:projectsStarted).flatMap(item=>activityDates.flatMap(([key,label])=>{
    const date=profile.records[item.id]?.[key];
    return date?[{id:item.id+'-'+key,label,date,item,href:'#journey-card-'+item.id}]:[];
  })).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,4);

  return <div className="jd-dashboard" data-profile={!project}>
    <div className="jp-main">
    {project ? <header className="jd-heading">
      <div>
        <a className="jd-back" href={progressHref()}><ArrowLeft size={16}/> All journeys</a>
        <h1>{project.name}</h1>
      </div>
      <div className="jd-heading-actions">
        <a className="jd-start" href="?view=projects&start=1"><Plus size={20}/> Start a New Journey</a>
      </div>
    </header> : <ProfileIntro profile={profile} summary={summary} onEdit={onEdit}/>}

    {project ? <JourneyCard project={project} summary={summary} detail onMarkRead={onMarkRead}/>
      : <section id="my-project-journeys" className="jd-journeys" aria-label="Project journeys">
      <div className="jp-journey-heading"><h2>Journeys</h2></div>
      {(journeys.length>1||stageFilter!==null) && <div className="jd-filter-row">
        <label>Show <select value={journeyFilter} onChange={event=>{setJourneyFilter(event.target.value as typeof journeyFilter);setStageFilter(null);}}>
          <option value="all">All journeys</option><option value="active">In progress</option><option value="complete">All stages recorded</option>
        </select></label>
        {stageFilter!==null && <button type="button" onClick={()=>setStageFilter(null)}>Clear {steps[stageFilter].label} filter</button>}
      </div>}
      {journeys.length===0 ? <div className="jd-empty-hero">
        <Compass size={43} strokeWidth={1.2}/><h2>Choose a conservation project</h2>
        <a className="jd-link" href="?view=projects&start=1">Start a New Journey <ArrowRight size={17}/></a>
      </div> : visible.length>0 ? <div className="jd-card-grid">{visible.map(({item,summary:journey})=>
        <JourneyCard key={item.id} project={item} summary={journey} onMarkRead={onMarkRead}/>
      )}</div> : <p className="jd-empty">No journeys match this filter.</p>}
    </section>}

    {((!project&&journeys.length>0)||recent.length>0) && <section className="jd-insights" aria-label="Progress insights">
      {!project&&journeys.length>0&&<div className="jd-chart">
        <h2>Stages recorded</h2>
        {steps.map((step,index)=>{
          const done=journeys.filter(item=>item.summary.steps[index].done).length;
          return <button key={step.label} type="button" disabled={done===journeys.length}
            aria-pressed={stageFilter===index} aria-label={step.label+': '+done+' of '+journeys.length+' recorded. Show unfinished journeys'}
            onClick={()=>{
              setJourneyFilter('all');
              setStageFilter(stageFilter===index?null:index);
              document.getElementById('my-project-journeys')?.scrollIntoView({block:'start'});
            }}>
            <span>{step.label}</span><meter min={0} max={journeys.length} value={done} aria-hidden="true"/><small>{done}/{journeys.length}</small>
          </button>;
        })}
      </div>}
      {recent.length>0&&<div className="jd-timeline">
        <h2>Recent milestones</h2>
        <ol>{recent.map(event=><li key={event.id}>
          <time dateTime={event.date}>{new Date(event.date).toLocaleDateString(undefined,{month:'short',day:'numeric'})}</time>
          <div><strong>{event.label}</strong>{!project&&<a href={event.href}>{event.item.name}</a>}</div>
        </li>)}</ol>
      </div>}
    </section>}

    {!project && <ProfileDetails profile={profile} summary={summary} onEdit={onEdit}/>}
    </div>
    {!project && <ProfileRail summary={summary} onChange={()=>refreshProfile(version=>version+1)}/>}
  </div>;
}
