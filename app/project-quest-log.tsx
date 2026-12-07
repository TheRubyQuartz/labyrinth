import {useCallback,useEffect,useRef,useState,type ReactNode} from 'react';
import {Bookmark,Check,ChevronDown,ScrollText,X} from 'lucide-react';
import {projects,type JourneyProfile,type Project} from './conservation-journey-data';
import {activeDeviceProfile,activeJourneyId} from './journey-profile-storage';
import {questLogChange,readNotebook} from './journey-notebook';
import {openQuestLog,type SavedSection} from './saved-entries-strip';
import './project-quest-log.css';

const savedEmptyText:Record<SavedSection,string>={
  projects:'No projects selected yet.',
  archive:'No Archive entries saved here yet.',
  workshop:'No Workshop work or skills saved to this journey.',
  network:'No Network posts saved to this journey.',
};

function projectItem(project:Project) {
  return {
    id:project.id,
    title:project.name,
    body:<><p>{project.place} · {project.organization}</p><p>{project.summary}</p></>,
  };
}

function Items({items,empty}:{items:{id:string;title:string;body?:ReactNode}[];empty:string}) {
  if (!items.length) return <p className="quest-log-empty">{empty}</p>;
  return <div className="quest-log-items">{items.map(item=>item.body?
    <details key={item.id}><summary>{item.title}</summary><div>{item.body}</div></details>:
    <p key={item.id}>{item.title}</p>
  )}</div>;
}

export function ProjectQuestLog() {
  const dialog=useRef<HTMLDialogElement>(null);
  const [open,setOpen]=useState(false);
  const [savedSection,setSavedSection]=useState<SavedSection>();
  const [projectId,setProjectId]=useState('');
  const [profile,setProfile]=useState<JourneyProfile>();
  const [journeys,setJourneys]=useState<typeof import('./journey-summary')>();
  const [loadError,setLoadError]=useState(false);
  const [,refresh]=useState(0);
  const project=projects.find(item=>item.id===projectId);

  const show=useCallback((section?:SavedSection)=>{
    const current=activeDeviceProfile();
    if (!current) return;
    setSavedSection(section);
    setProfile(current);
    const defaultJourney=current.interests.includes(current.active)?current.active:current.interests[0] ?? '';
    setProjectId(section==='projects'?'':activeJourneyId() ?? (section==='archive'?'':defaultJourney));
    if (!dialog.current?.open) dialog.current?.showModal();
    setOpen(true);
    if (!journeys) {
      setLoadError(false);
      void import('./journey-summary').then(setJourneys,()=>setLoadError(true));
    }
  },[journeys]);

  useEffect(()=>{
    const changed=()=>{if(dialog.current?.open) {setProfile(activeDeviceProfile());refresh(value=>value+1);}};
    const openSaved=(event:Event)=>show((event as CustomEvent<SavedSection>).detail);
    addEventListener(openQuestLog,openSaved);
    addEventListener(questLogChange,changed);
    addEventListener('storage',changed);
    return ()=>{
      removeEventListener(openQuestLog,openSaved);
      removeEventListener(questLogChange,changed);
      removeEventListener('storage',changed);
    };
  },[show]);

  const choices=profile && journeys?journeys.profileProjects(profile):[];
  const projectsSaved=savedSection==='projects';
  const archiveSaved=savedSection==='archive';
  const showAll=projectsSaved || archiveSaved;
  const summary=profile && journeys && !projectsSaved && (project || archiveSaved)?journeys.getJourneySummary(profile,project):undefined;
  const notes=project?readNotebook(project.id):[];
  const archiveItems=summary?.entries.map(({id,name,entry})=>({id,title:name,body:entry?.desc && <p>{entry.desc}</p>}));
  const stages=summary&&project?[
    [projectItem(project)],
    archiveItems ?? [],
    [
      ...summary.skills.map(skill=>({id:skill.id,title:skill.name,body:<p>{skill.done} of {skill.total} modules completed</p>})),
      ...summary.work.map(work=>({id:work.id,title:work.title,body:<p className="quest-log-text">{work.description}</p>})),
    ],
    [
      ...summary.posts.map(post=>({id:post.id,title:post.text.slice(0,70) || post.alt || 'Media post',body:post.text&&<p>{post.text}</p>})),
      ...summary.replies.map(reply=>({id:reply.id,title:'Reply',body:<p>{reply.text}</p>})),
      ...summary.followed.map(person=>({id:'follow:'+person.id,title:'Following '+person.name,body:<p>{person.bio}</p>})),
      ...summary.orgs.map(org=>({id:'org:'+org.name,title:org.name})),
      ...summary.reposts.map(post=>({id:'share:'+post.id,title:'Shared · '+post.name})),
      ...summary.savedPosts.map(post=>({id:'saved:'+post.id,title:'Saved · '+post.name})),
      ...summary.likedPosts.map(post=>({id:'like:'+post.id,title:'Liked · '+post.name})),
    ],
  ]:[];
  const savedItems=projectsSaved?choices.filter(item=>!projectId || item.id===projectId).map(projectItem)
    : archiveSaved?archiveItems:savedSection==='network'
    ? summary?.savedPosts.map(post=>({id:post.id,title:post.name}))
    : stages[2];
  const dates=summary?([
    ['Reading recorded',summary.guided.learned],
    ['Practice recorded',summary.guided.practiceDone],
    ['Brief saved',summary.guided.briefSaved],
    ['Outreach recorded',summary.guided.contacted],
  ] as const).filter(([,date])=>date):[];

  return <>
    <button className="quest-log-launcher" type="button" onClick={()=>show()} aria-label="Open project quest log"
      title="Quest log" aria-controls="project-quest-log" aria-haspopup="dialog" aria-expanded={open && !savedSection}>
      <ScrollText size={24} strokeWidth={1.6}/>
    </button>
    <dialog id="project-quest-log" className="quest-log" ref={dialog} aria-labelledby="quest-log-heading"
      onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget) dialog.current?.close();}}>
      <div className="quest-log-inner">
        <header>
          {savedSection?<Bookmark size={21} strokeWidth={1.5} aria-hidden="true"/>:<ScrollText size={21} strokeWidth={1.5} aria-hidden="true"/>}
          <h2 id="quest-log-heading">{savedSection?'Your saved entries':'Quest log'}</h2>
          <button autoFocus type="button" aria-label="Close panel" onClick={()=>dialog.current?.close()}><X size={21}/></button>
        </header>
        {!journeys && <p role="status">{loadError?'This panel could not load.':'Loading…'}</p>}
        <label>Journey<select value={projectId} disabled={!journeys || !choices.length}
          onChange={event=>setProjectId(event.currentTarget.value)}>
          <option value="" disabled={!showAll}>{projectsSaved?'All projects':archiveSaved?'All saved entries':'Select a journey'}</option>
          {choices.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}
        </select></label>
        {journeys && !choices.length && !showAll && <p className="quest-log-empty">Choose a project to start a journey.</p>}
        {savedSection && (summary || (projectsSaved && journeys)) && <div key={projectId+savedSection}>
          <Items items={savedItems ?? []} empty={savedEmptyText[savedSection]}/>
        </div>}
        {summary && !savedSection && <div key={projectId}>
          <ol aria-label="Quest updates">{summary.steps.map((step,index)=><li key={step.label}>
            <details>
              <summary data-done={step.done}>
                <span className="quest-log-seal">{step.done?<Check size={15} aria-label="Complete"/>:index+1}</span>
                <span><strong>{step.label}</strong><small>{step.status}</small></span>
                <ChevronDown size={17} aria-hidden="true"/>
              </summary>
              <Items items={stages[index] ?? []} empty="No activity recorded for this stage."/>
            </details>
          </li>)}</ol>
          {!!dates.length && <dl className="quest-log-milestones">{dates.map(([name,date])=><div key={name}>
            <dt>{name}</dt><dd><time dateTime={date}>{new Date(date!).toLocaleDateString()}</time></dd>
          </div>)}</dl>}
          <section className="quest-log-journal" aria-labelledby="quest-log-journal-heading">
            <h3 id="quest-log-journal-heading">Journal entries</h3>
            <Items items={notes.map(note=>({id:note.id,title:note.title,body:<>
              <small>{note.section} · <time dateTime={note.updated}>{new Date(note.updated).toLocaleDateString()}</time></small>
              <p className="quest-log-text">{note.text}</p>
            </>}))} empty="No journal entries saved for this journey."/>
          </section>
        </div>}
      </div>
    </dialog>
  </>;
}
