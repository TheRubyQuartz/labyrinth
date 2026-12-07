import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, BookOpen, Bookmark, Check, Compass, Network, Wrench} from 'lucide-react';
import {projectNetworkHref, projectReadingHref, projects, type JourneyProfile, type Project} from './conservation-journey-data';
import {archiveKey, profileStorage, readJourneyList, readProfileJson, saveJourneyList, selectJourneySession, stringList} from './journey-profile-storage';
import {profileProjects, progressHref} from './journey-summary';
import {projectOverviews} from './project-overviews';
import {records} from './chesapeake-data';
import {skillAreas} from './workshop-skill-areas';
import {skillNodes, workshopCourseHref} from './workshop-skills';
import {beginWalkthrough,navigateWalkthrough,newJourneyDraftKey as draftKey,readWalkthrough,saveWalkthrough,walkthroughChange} from './journey-walkthrough-state';
import projectPhotos from '../public/project-photos/credits.json';
import './journey-onboarding.css';

const steps = [
  {title:'Choose your Projects', section:'Projects', icon:Compass, href:'?view=projects',
    purpose:'Find a conservation project on the globe or browse the project cards. Each overview explains the work, where it happens, and who is involved.',
    use:'Start a new journey to follow one or more projects. My Journey keeps each project’s entries, skills, and connections together.'},
  {title:'Get Informed', section:'Archive', icon:BookOpen, href:'?view=archive',
    purpose:'Browse species, regions, and tools. Each entry brings together records and context you can use to understand a project.',
    use:'Open a related entry, check its date and coverage, and save it to revisit from your journey.'},
  {title:'Get Elevated', section:'Workshop', icon:Wrench, href:'?view=workshop',
    purpose:'Explore the 12 skill trees. Open a skill area to read its lessons, try a worked example, and complete assignments.',
    use:'Choose a skill that helps with your project, save your practice, and check completed lessons in the classroom.'},
  {title:'Get Connected', section:'Network', icon:Network, href:'?view=social',
    purpose:'Find people and organizations, review saved work, and compose a post or collaboration draft.',
    use:'Bring a question from Archive or work from Workshop. Posts and drafts are saved on this device.'},
] as const;

const guideInstructions=[
  [
    'On the homepage globe, click Find a project. Type a place or part of a project name in the search box.',
    'Click a result, then click Project overview on the card. Read the summary, region, organization, and dated updates.',
    'In My Journey, click Start a New Journey. Select one or more project cards. A check means a card is selected.',
    'If you selected several projects, choose one under Guide me through. Click Get Informed to save your selection and continue.',
  ],
  [
    'In the second homepage scene, click Find a species, Find a region, or Find a tool.',
    'Click a name on an ice block to see its summary. Use Open overview for the full entry, or open Archive from the navigation bar.',
    'In Archive, type a subject or place into Search entries. Click Explore entry on a result. Check the source, dates, and location.',
    'Click Save to Archive near the entry title. Choose Saved in Archive later to find it again.',
  ],
  [
    'Open Workshop and click View skills. Click one of the 12 discipline cards.',
    'Click a topic on a branch to open that module. A module is a group of lessons on the same topic.',
    'Click a lesson in Course content. Read the material, try the example, and then use the check next to the lesson to mark it complete.',
    'Click Notes, type what you tried, and click Save notes. You can keep working on the same skill later.',
  ],
  [
    'In the fourth homepage scene, select Post, Share, or Collaborate. Then click Network to open your choice.',
    'For a post, type a short update in the composer. Click Post locally if you want it saved to your feed on this device.',
    'Click Communities beside Following and choose a topic. Read an example conversation to see what others might ask about.',
    'For a collaboration draft, pick an example recipient, write a short question, and click Save draft. You can revisit your own progress in My Journey.',
  ],
] as const;

const photos: Record<string,{file:string}> = projectPhotos;
const projectIds=new Set(projects.map(project=>project.id));

function StepTrack({stage,onSelect}: {stage:number;onSelect?:(index:number)=>void}) {
  return <ol className="jo-track" aria-label="Journey steps">
    {steps.map(({section,icon:Icon},index)=><li key={section} data-current={index===stage} data-past={index<stage}>
      {onSelect ? <button type="button" aria-current={index===stage?'step':undefined} onClick={()=>onSelect(index)}>
        <Icon size={18}/><span>{section}</span>
      </button> : <span aria-current={index===stage?'step':undefined}><Icon size={18}/><span>{section}</span></span>}
    </li>)}
  </ol>;
}

export default function JourneyOnboarding({profile}: {profile?:JourneyProfile}) {
  const [stage,setStage]=useState(0);
  const [tourError,setTourError]=useState('');
  const step=steps[stage];
  return <section className="jo-page" aria-labelledby="jo-guide-title">
    <header className="jo-heading">
      <h1 id="jo-guide-title">Onboarding Guide</h1>
      <a href={progressHref()}>My Journey</a>
    </header>
    {profile && <div className="jo-tour-start">
      <button type="button" className="cj-primary" onClick={()=>{
        const project=profileProjects(profile).find(item=>item.id===profile.active) ?? profileProjects(profile)[0];
        if (!beginWalkthrough(profile.id,project?.id)) setTourError('Walkthrough needs browser session storage.');
      }}><Compass size={17}/> Interactive walkthrough</button>
      {tourError && <small role="status">{tourError}</small>}
    </div>}
    <StepTrack stage={stage} onSelect={setStage}/>
    <article className="jo-panel" aria-label={step.section}>
      <h2>{step.title}</h2>
      <p>{step.purpose}</p>
      <ol className="jo-guide-steps">{guideInstructions[stage].map(instruction=><li key={instruction}>{instruction}</li>)}</ol>
      <a className="jo-link" href={step.href}>Explore {step.section} <ArrowRight size={16}/></a>
    </article>
    <footer className="jo-actions">
      {stage>0 && <button className="jo-back" type="button" onClick={()=>setStage(stage-1)}><ArrowLeft size={16}/> Back</button>}
      {stage<steps.length-1
        ? <button className="cj-primary" type="button" onClick={()=>setStage(stage+1)}>Next: {steps[stage+1].section} <ArrowRight size={17}/></button>
        : <a className="cj-primary" href="?view=projects&start=1">Start a New Journey <ArrowRight size={17}/></a>}
    </footer>
  </section>;
}

type Draft = {stage:number;selected:string[];focus:string};

function initialDraft(started:Set<string>,walkthrough:ReturnType<typeof readWalkthrough>): Draft {
  const guided=Boolean(walkthrough?.choosing);
  const stored=readProfileJson(draftKey) as Partial<Draft>|null;
  const selected=[...new Set(stringList(stored?.selected).filter(id=>projectIds.has(id)))];
  const params=new URLSearchParams(location.search);
  const suggested=params.get('interest') ?? params.get('project') ?? '';
  if (guided && params.has('interest') && projectIds.has(suggested)) {
    return {stage:0,selected:[...new Set([...selected,suggested])],focus:suggested};
  }
  if (selected.length) return {
    stage:!guided && typeof stored?.stage==='number' && Number.isInteger(stored.stage) && stored.stage>=0 && stored.stage<steps.length ? stored.stage : 0,
    selected,focus:stored?.focus && selected.includes(stored.focus)?stored.focus:selected[0],
  };
  const focus=projectIds.has(suggested)&&!started.has(suggested)?suggested:'';
  return {stage:0,selected:focus?[focus]:[],focus};
}

function RecommendedLesson({project}: {project:Project}) {
  const community=project.theme.includes('communities');
  const discipline=community?'community':'ecology';
  const areaId=community?'civic-life':'habitat-conservation';
  const skill=skillNodes.find(node=>node.id===discipline);
  const area=skillAreas[discipline].flatMap(group=>group.areas).find(item=>item.id===areaId);
  return <article className="jo-panel">
    <h2>{skill?.name} · {area?.name}</h2>
    <p>{project.practice}</p>
    <p><strong>Make</strong> {project.deliverable}</p>
    <a className="jo-link" href={workshopCourseHref(discipline,areaId,project.id)}>Open Workshop lesson <ArrowRight size={16}/></a>
  </article>;
}

export function StartJourney({profile,onSaveProjects}: {
  profile:JourneyProfile;
  onSaveProjects:(selected:string[],focus:string)=>boolean;
}) {
  const [started]=useState(()=>new Set(profileProjects(profile).map(project=>project.id)));
  const [walkthrough,setWalkthrough]=useState(()=>readWalkthrough(profile.id));
  const [draft,setDraft]=useState(()=>initialDraft(started,walkthrough));
  const [query,setQuery]=useState('');
  const [saved,setSaved]=useState<string[]>([]);
  const [status,setStatus]=useState('');
  const heading=useRef<HTMLHeadingElement>(null);
  const {selected,stage,focus}=draft;
  const choosingInTour=stage===0 && walkthrough?.choosing &&
    (walkthrough.step.startsWith('globe') || walkthrough.step.startsWith('choose')) && !walkthrough.paused;
  useEffect(()=>{
    const sync=()=>setWalkthrough(readWalkthrough(profile.id));
    addEventListener(walkthroughChange,sync);
    return ()=>removeEventListener(walkthroughChange,sync);
  },[profile.id]);
  const shown=projects.filter(project=>(choosingInTour || !started.has(project.id) || selected.includes(project.id))
    && [project.name,project.place,project.theme].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const project=projects.find(item=>item.id===focus);
  const overview=project && projectOverviews[project.id];
  const entries=project?.archiveEntries ?? [];
  useEffect(()=>{setSaved(focus?readJourneyList(archiveKey,'archive',focus):[]);},[focus]);

  function update(next:Draft) {
    setDraft(next);
    try { profileStorage.setItem(draftKey,JSON.stringify(next)); }
    catch { /* The visible setup can continue while this page remains open. */ }
  }

  function changeStage(next:number) {
    setStatus('');
    update({...draft,stage:next});
    requestAnimationFrame(()=>heading.current?.focus());
  }

  function toggleProject(id:string) {
    const next=selected.includes(id)?selected.filter(item=>item!==id):[...selected,id];
    update({...draft,selected:next,focus:next.includes(focus)?focus:next[0]??''});
  }

  function toggleEntry(id:string) {
    if (!project) return;
    const current=readJourneyList(archiveKey,'archive',project.id);
    const removing=current.includes(id);
    const next=removing?current.filter(item=>item!==id):[...current,id];
    try {
      saveJourneyList(archiveKey,'archive',next,project.id);
      setSaved(next);
      setStatus(removing?'Entry removed from Archive.':'Entry saved to your Archive.');
    } catch { setStatus('Browser storage is unavailable.'); }
  }

  function advance() {
    if (!project) return;
    if (stage===0 && !onSaveProjects(selected,focus)) {
      setStatus('Couldn’t save your selection. Check browser storage and try again.');
      return;
    }
    if (stage===0) selectJourneySession(project.id);
    if (choosingInTour && walkthrough) {
      if (saveWalkthrough(profile.id,{...walkthrough,project:project.id,step:'project'})) {
        navigateWalkthrough('?view=projects&project='+encodeURIComponent(project.id));
      } else setStatus('Your projects are saved. Restore browser session storage and try again to continue the walkthrough.');
      return;
    }
    if (stage<steps.length-1) { changeStage(stage+1); return; }
    if (!onSaveProjects(selected,focus)) return;
    try { profileStorage.setItem(draftKey,'null'); }
    catch { /* Network remains available if the setup draft could not be cleared. */ }
    location.assign(projectNetworkHref(project.id));
  }

  return <section className="jo-page" aria-labelledby="jo-title">
    <header className="jo-heading">
      <div><p>Start a New Journey · {stage+1} of {steps.length}</p>
        <h1 ref={heading} id="jo-title" tabIndex={-1}>{steps[stage].title}</h1></div>
      <a href={progressHref()}>My Journey</a>
    </header>
    <StepTrack stage={stage}/>
    {stage===0 ? <>
      {!walkthrough && <div className="jo-tour-start">
        <button type="button" className="jo-back" onClick={()=>{
          if (!beginWalkthrough(profile.id)) setStatus('Walkthrough needs browser session storage.');
        }}><Compass size={17}/> Start guided walkthrough</button>
        <small>Optional</small>
      </div>}
      <div className="jo-toolbar">
        <label><span className="sr-only">Search conservation projects</span><input type="search" placeholder="Search projects" value={query} onChange={event=>setQuery(event.currentTarget.value)}/></label>
        <span aria-live="polite">{selected.length} selected</span>
      </div>
      <ul className="jo-projects">{shown.map(item=>{
        const chosen=selected.includes(item.id);
        return <li key={item.id}><button type="button" aria-pressed={chosen} onClick={()=>toggleProject(item.id)}>
          {photos[item.id] && <img src={import.meta.env.BASE_URL+'project-photos/'+photos[item.id].file} alt="" loading="lazy"/>}
          <span className="jo-project-name">{item.name}<small>{item.place}</small></span>
          <span className="jo-select" aria-hidden="true">{chosen?<Check size={18}/>:null}</span>
        </button></li>;
      })}</ul>
      {!shown.length && <p>{query.trim()?'No matching projects.':'You’ve started all available projects.'}</p>}
      {selected.length>1 && <label className="jo-focus">Guide me through
        <select value={focus} onChange={event=>update({...draft,focus:event.currentTarget.value})}>
          {projects.filter(item=>selected.includes(item.id)).map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>}
    </> : project && <>
      <p className="jo-selection">{project.name}</p>
      {stage===1 && <article className="jo-panel">
        <h2>{entries.length?'Related Archive entries':'Project reading'}</h2>
        <p>{overview?.reading ?? project.learn}</p>
        {entries.length>0 && <ul className="jo-archive-list">{entries.map(entry=>{
          const record=records.find(item=>item.id===entry.id);
          const bookmarked=saved.includes(entry.id);
          return <li key={entry.id}>
            <details><summary>{entry.title}</summary>
              <p>{record?.desc ?? entry.reason}</p>
              <a href={'?entry='+encodeURIComponent(entry.id)+'&journey='+encodeURIComponent(project.id)}>Open full entry <ArrowRight size={15}/></a>
            </details>
            <button type="button" aria-label={(bookmarked?'Remove ':'Save ')+entry.title} aria-pressed={bookmarked} onClick={()=>toggleEntry(entry.id)}>
              {bookmarked?<Check size={16}/>:<Bookmark size={16}/>} {bookmarked?'Saved':'Save'}
            </button>
          </li>;
        })}</ul>}
        {!entries.length && <a className="jo-link" href={projectReadingHref(project.id)}>Open project reading <ArrowRight size={16}/></a>}
      </article>}
      {stage===2 && <RecommendedLesson project={project}/>}
      {stage===3 && <article className="jo-panel">
        <h2>{project.organization}</h2>
        <p>{overview?.involvement.detail ?? project.action}</p>
        <p>Bring your Workshop work or start with this question.</p>
        <blockquote>{project.question}</blockquote>
      </article>}
    </>}
    <p role="status" className="jo-status">{status}</p>
    <footer className="jo-actions">
      {stage>0 && <button type="button" className="jo-back" onClick={()=>changeStage(stage-1)}><ArrowLeft size={16}/> Back</button>}
      <button type="button" className="cj-primary" disabled={!project} onClick={advance}
        data-walkthrough={choosingInTour?'save-projects':undefined}>
        {choosingInTour?'Start selected journeys':stage===steps.length-1?'Open Network':steps[stage+1].title} <ArrowRight size={17}/>
      </button>
    </footer>
  </section>;
}
