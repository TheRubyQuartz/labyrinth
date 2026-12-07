import {lazy, Suspense, useEffect, useState} from 'react';
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ClipboardCheck, Compass, Download, FolderOpen, GraduationCap, List, MoreVertical, Pencil, PlayCircle, Search, Share2, Sparkles, Star, Trophy, X} from 'lucide-react';
import {saveNotebookEntry} from './journey-notebook';
import {completeWalkthroughTask} from './journey-walkthrough-state';
import {activeJourneyProject, journeyStorageKey, profileStorage, recordSkillStarted, saveJourneyList, skillsKey, readJourneyList, readProfileJson} from './journey-profile-storage';
import {skillNodes, workshopBackDestination, workshopCourseHref} from './workshop-skills';
import {areaKey, disciplineProgress, skillAreas} from './workshop-skill-areas';
import {branchMethods} from './workshop-branch-methods';
import {culturalHistoryCourse} from './workshop-cultural-history';
import {fieldCases} from './workshop-field-cases';
import {advancedCases} from './workshop-advanced-cases';
import LecturePlayer from './workshop-lecture-player';
import notes from './workshop-classroom-notes.json';
import './workshop-course.css';

const WorkshopSimulator = lazy(() => import('./workshop-simulator'));

const simulationExercises = {
  'ecology:numerical-models': {
    preset: 'recovery',
    prompt: 'Record the final population index with the default settings. Change only annual growth, then run the same time period and compare the two final values.',
  },
  'ecology:habitat-conservation': {
    preset: 'habitat',
    prompt: 'Run two scenarios with different habitat improvements and keep everything else fixed. Compare the population index, then name a field indicator that could test the habitat assumption.',
  },
} as const;

const courseTabs = [
  ['search','Search'],
  ['overview','Overview'],
  ['questions','Q&A'],
  ['notes','Notes'],
  ['announcements','Announcements'],
  ['reviews','Reviews'],
  ['tools','Learning tools'],
] as const;

type CourseTab = typeof courseTabs[number][0];

function currentTab(): CourseTab {
  const hash = location.hash.slice(1);
  return courseTabs.find(([id]) => id === hash)?.[0] ?? 'overview';
}

function storedReview(key: string) {
  const value = readProfileJson(key);
  if (!value || typeof value !== 'object') return {rating: '', text: ''};
  const review = value as {rating?: unknown; text?: unknown};
  return {
    rating: typeof review.rating === 'string' && /^[1-5]$/.test(review.rating) ? review.rating : '',
    text: typeof review.text === 'string' ? review.text.slice(0, 1500) : '',
  };
}
type Discipline = typeof skillNodes[number];
type CourseRoute = {
  discipline:Discipline;
  project?:string;
  back:ReturnType<typeof workshopBackDestination>;
};

function CourseBack({href,useHistory}: ReturnType<typeof workshopBackDestination>) {
  return <a className="wc-back-link" href={href} onClick={event=>{
    if (!useHistory || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.back();
  }}><ArrowLeft size={18} aria-hidden="true"/> Back</a>;
}

function CourseOutline({discipline, project, active}: Omit<CourseRoute,'back'> & {active?:string}) {
  const completed=readJourneyList(skillsKey,'skills');
  let order=0;
  return <div className="wc-discipline-outline">
    {active && <a className="wc-overview-link" href={workshopCourseHref(discipline.id,undefined,project)}>
      <GraduationCap size={17}/> {discipline.name} overview
    </a>}
    {skillAreas[discipline.id].map(branch=><section key={branch.name}>
      <h3>{branch.name}</h3>
      <ol>
        {branch.areas.map(area=>{
          const done=completed.includes(areaKey(discipline.id,area.id));
          return <li key={area.id}>
            <a href={workshopCourseHref(discipline.id,area.id,project)}
              aria-current={active===area.id?'page':undefined}>
              <span className="wc-module-number">{++order}</span>
              <span>{area.name}</span>
              {done && <Check aria-label="Completed" size={15}/>}
            </a>
          </li>;
        })}
      </ol>
    </section>)}
  </div>;
}

function DisciplineClassroom({discipline, project, back}: CourseRoute) {
  const progress=disciplineProgress(discipline.id,readJourneyList(skillsKey,'skills'));
  useEffect(()=>{
    document.title=discipline.name+' | Workshop';
    recordSkillStarted(discipline.id);
  },[discipline.id,discipline.name]);

  return <div className="wc-app">
    <main className="wc-wrap">
      <header className="wc-header">
        <CourseBack {...back}/>
        <h1>{discipline.name}</h1>
        <a className="lab-site-brand wc-wordmark" href="./" aria-label="Labyrinth home"><Compass size={20}/> Labyrinth</a>
      </header>
      <div className="wc-discipline-layout">
        <section className="wc-discipline-intro" aria-label={discipline.name+' overview'}>
          <img src={import.meta.env.BASE_URL+'workshop-photos/'+discipline.id+'.jpg'} alt="" decoding="async"/>
          <div className="wc-discipline-copy">
            <h2>{discipline.subtitle}</h2>
            <p>{discipline.description}</p>
          </div>
        </section>
        <nav className="wc-discipline-nav" aria-label="Course order">
          <div className="wc-discipline-nav-header">
            <h2>Choose a module</h2>
            <p>{progress.done} of {progress.total} modules complete</p>
            <progress value={progress.done} max={progress.total} aria-label="Course modules complete"/>
          </div>
          <CourseOutline discipline={discipline} project={project}/>
        </nav>
      </div>
    </main>
  </div>;
}

export default function WorkshopCourse() {
  const params=new URLSearchParams(location.search);
  const discipline=skillNodes.find(skill=>skill.id===params.get('lesson')) ?? skillNodes[0];
  const branches=skillAreas[discipline.id];
  const areaId=params.get('area');
  const branch=branches.find(group=>group.areas.some(item=>item.id===areaId));
  const area=branch?.areas.find(item=>item.id===areaId);
  const project=activeJourneyProject();
  const back=workshopBackDestination(discipline.id,project?.id);
  return area && branch
    ? <AreaClassroom discipline={discipline} branch={branch} area={area} back={back}/>
    : <DisciplineClassroom discipline={discipline} project={project?.id} back={back}/>;
}

function AreaClassroom({discipline, branch, area, back}: {
  discipline:Discipline;
  branch:(typeof skillAreas)[string][number];
  area:(typeof skillAreas)[string][number]['areas'][number];
  back:ReturnType<typeof workshopBackDestination>;
}) {
  const params=new URLSearchParams(location.search);
  const branches=skillAreas[discipline.id];
  const [method, commonError] = branchMethods[branch.name];
  const key = areaKey(discipline.id, area.id);
  const [concept, example, criteria] = (notes as Record<string,string[]>)[key];
  const course = key === 'community:cultural-history' ? culturalHistoryCourse : undefined;
  const [methodTitle, technique, workedCase, diagnostic, artifact] = fieldCases[key] ?? [];
  const advanced = advancedCases[key];
  const standardGroups = [
    {name:'Foundations', lectures:[
      {id:'0', name:'Course overview', minutes:3, icon:GraduationCap},
      {id:'1', name:'Core principle and method', minutes:8, icon:BookOpen},
      {id:'technique', name:methodTitle, minutes:10, icon:BookOpen},
    ]},
    {name:'Worked cases', lectures:[
      {id:'2', name:'First worked example', minutes:8, icon:PlayCircle},
      {id:'application', name:'Applied comparison', minutes:12, icon:PlayCircle},
      {id:'diagnostic', name:'Diagnose a misleading result', minutes:12, icon:ClipboardCheck},
    ]},
    {name:'Project studio', lectures:[
      {id:'3', name:'Guided practice', minutes:20, icon:Pencil},
      {id:'artifact', name:'Build a project artifact', minutes:25, icon:Pencil},
    ]},
    {name:'Advanced case and assessment', lectures:[
      {id:'advanced', name:advanced?.[0], minutes:12, icon:ClipboardCheck},
      {id:'handoff', name:'Advanced assignment and hand-off', minutes:30, icon:Pencil},
      {id:'4', name:'Review and revise', minutes:12, icon:ClipboardCheck},
    ]},
  ];
  const lectures = course?.lectures ?? standardGroups.flatMap(group=>group.lectures);
  const courseGroups = course?.groups ?? standardGroups.map(group=>({name:group.name, ids:group.lectures.map(unit=>unit.id)}));
  const fullCourse = lectures.map(unit=>unit.id);
  const studyMinutes = lectures.reduce((total, unit) => total + unit.minutes, 0);
  const simulation = simulationExercises[key as keyof typeof simulationExercises];
  const project = activeJourneyProject();
  const draftKey = journeyStorageKey('labyrinth-classroom-notes:' + key);
  const positionKey = journeyStorageKey('labyrinth-classroom-position:' + key);
  const [resumeIndex] = useState(()=>{
    const last=readProfileJson(positionKey);
    return lectures.findIndex(unit=>unit.id===last);
  });
  const [section, setSection] = useState(() => {
    const index = lectures.findIndex(unit => unit.id === params.get('unit'));
    return Math.max(0, index);
  });
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const progressKey = journeyStorageKey('labyrinth-classroom-sections:' + key);
  const reviewKey = journeyStorageKey('labyrinth-classroom-review:' + key);
  const [unitsDone, setUnitsDone] = useState(() => {
    const units = readProfileJson(progressKey);
    if (Array.isArray(units)) return fullCourse.filter(unit => units.includes(unit));
    return readJourneyList(skillsKey,'skills').includes(key)
      ? fullCourse.filter(unit => /^[0-4]$/.test(unit))
      : [];
  });
  const [curriculumOpen, setCurriculumOpen] = useState(true);
  const [mobileCurriculum,setMobileCurriculum]=useState(false);
  const [lectureOpen,setLectureOpen]=useState(true);
  const [shareStatus,setShareStatus]=useState('');
  const [search,setSearch] = useState('');
  const [studyGuide,setStudyGuide]=useState(false);
  const [choice,setChoice] = useState<number>();
  const [checked,setChecked] = useState(false);
  const [tab, setTab] = useState(currentTab);
  const [review, setReview] = useState(() => storedReview(reviewKey));
  const completed = unitsDone.length === fullCourse.length;
  const [answer, setAnswer] = useState(() => {
    const value = readProfileJson(draftKey);
    return typeof value === 'string' ? value : '';
  });
  const [status, setStatus] = useState('');
  const [tabStatus, setTabStatus] = useState('');
  const query = search.trim().toLowerCase();
  const visibleGroups = courseGroups.map(group=>({
    ...group, visibleIds:group.ids.filter(id=>!query || (lectures.find(unit=>unit.id===id)?.name ?? '').toLowerCase().includes(query)
      || group.name.toLowerCase().includes(query)),
  })).filter(group=>group.visibleIds.length);

  function navigate(index: number) {
    setSection(index);
    setLectureOpen(true);
    setMobileCurriculum(false);
    setStatus('');
    try { profileStorage.setItem(positionKey, JSON.stringify(lectures[index].id)); }
    catch { /* Reading remains available if browser storage is unavailable. */ }
    completeWalkthroughTask('classroom');
    requestAnimationFrame(()=>{
      document.getElementById('wc-lessons')?.scrollIntoView({block:'nearest'});
      document.getElementById('wc-title')?.focus({preventScroll:true});
    });
  }

  function saveNotes() {
    try {
      profileStorage.setItem(draftKey, JSON.stringify(answer));
      saveNotebookEntry({id:'workshop:notes:'+key,section:'Workshop',title:discipline.name+' / '+area.name+' notes',text:answer});
      setTabStatus('Notes saved to your quest log.');
      if (answer.trim()) completeWalkthroughTask('practice-save');
    }
    catch { setTabStatus('Browser storage is unavailable.'); }
  }

  function saveCourseProgress(next: string[]) {
    try {
      const current = readJourneyList(skillsKey,'skills');
      const allDone = next.length === fullCourse.length;
      const wasAllDone = unitsDone.length === fullCourse.length;
      if ((allDone && !current.includes(key)) || (!allDone && wasAllDone && current.includes(key))) {
        saveJourneyList(skillsKey, 'skills', allDone ? [...current, key] : current.filter(item => item !== key));
      }
      profileStorage.setItem(progressKey, JSON.stringify(next));
      saveNotebookEntry({id:'workshop:progress:'+key,section:'Workshop',title:discipline.name+' / '+area.name+' progress',text:next.length?next.length+' of '+fullCourse.length+' lessons completed.':''});
      setUnitsDone(next);
      setStatus(allDone ? 'Course complete.' : '');
      if (next.length>unitsDone.length) completeWalkthroughTask('workshop-complete');
    } catch { setStatus('Browser storage is unavailable.'); }
  }

  function toggleUnit(index: number) {
    const unit = lectures[index].id;
    saveCourseProgress(unitsDone.includes(unit) ? unitsDone.filter(item => item !== unit) : [...unitsDone, unit]);
  }

  function selectTab(next: CourseTab) {
    setMobileCurriculum(false);
    setTab(next);
    setTabStatus('');
    const url = new URL(location.href);
    url.hash = next === 'overview' ? '' : next;
    history.replaceState(history.state, '', url);
  }

  function openPracticeNotes() {
    selectTab('notes');
    document.getElementById('wc-tab-notes')?.focus();
  }

  function saveReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!review.rating) return;
    try {
      profileStorage.setItem(reviewKey, JSON.stringify(review));
      setTabStatus('Review saved on this device.');
    } catch { setTabStatus('Browser storage is unavailable.'); }
  }

  useEffect(() => { document.title = area.name + ' | Workshop'; recordSkillStarted(discipline.id); }, [area.name, discipline.id]);

  const current = lectures[section];
  const unitComplete = unitsDone.includes(current.id);
  const correct = Array.from(key).reduce((sum,char)=>sum+char.charCodeAt(0),0)%2;
  const advancedChoices = advanced ? correct===0 ? [advanced[2],advanced[3]] : [advanced[3],advanced[2]] : [];
  const worksheet = [
    area.name+' · Workshop',
    'Project: '+(project?.name ?? '________________________________'),
    '',
    course ? 'Capstone: Build an illustrated account and evidence packet.' : 'Assignment: '+artifact,
    ...(advanced ? ['',advanced[0],advanced[1],advanced[5]] : []),
    '',
    'Starting inputs and source IDs:',
    'First attempt:',
    'Changed condition and result:',
    'Evidence or verification:',
    'Open question for a reviewer:',
  ].join('\n');
  const worksheetHref='data:text/plain;charset=utf-8,'+encodeURIComponent(worksheet);

  async function shareLecture() {
    const url=new URL(location.href);
    url.searchParams.set('unit',current.id);
    try { await navigator.clipboard.writeText(url.href); setShareStatus('Lecture link copied.'); }
    catch { setShareStatus('This browser could not copy the link.'); }
  }
  const modules=branches.flatMap(group=>group.areas);
  const moduleIndex=modules.findIndex(module=>module.id===area.id);
  const previous=modules[moduleIndex-1];
  const next=modules[moduleIndex+1];
  const lessons: Record<string, React.ReactNode> = {
    '0': <><p>{concept}</p><h3>What you’ll learn</h3><ul>
      <li>{area.practice}</li>
      <li>{methodTitle}.</li>
    </ul></>,
    '1': <><p>{concept}</p><h3>Method</h3><p>{method}</p><h3>Common mistake</h3><p>{commonError}</p>
      <h3>Success criterion</h3><blockquote>{criteria}</blockquote></>,
    technique: <><p>{technique}</p><section className="wc-exercise"><h3>First decision</h3>
      <p>Write down the input you would inspect first and the decision it can support. Use the worked case next to compare your reasoning.</p></section></>,
    '2': <><p>{example}</p><h3>Try the example</h3>
      <p>Work through the example in order. Write down your initial decision, the evidence behind it, and what would happen if you changed one condition.</p>
      <details><summary>Check your approach</summary><p>{criteria}</p></details></>,
    application: <><p>{workedCase}</p><section className="wc-exercise"><h3>Compare two outcomes</h3>
      <p>Reproduce the case as a sketch, table, or draft. Change one of its stated conditions and record how the decision changes. Keep both versions for the studio assignment.</p></section></>,
    diagnostic: <><p>{diagnostic}</p><p>{commonError}</p>
      <section className="wc-exercise"><h3>Test the failure case</h3>
        <p>Write one plausible wrong conclusion from your comparison. Apply the diagnostic, then write the corrected conclusion and the evidence you used.</p>
      </section></>,
    '3': <><p>{area.practice}</p><ol>
      <li>Make a first attempt using the method from the lesson. Record the starting inputs or references.</li>
      <li>Compare your result with the example. Change one choice and record the effect.</li>
      <li>Revisit the result using this criterion. {criteria}</li>
    </ol>
    {simulation && <section className="wc-simulator" aria-label="Simulation exercise">
      <p>{simulation.prompt}</p>
      <button type="button" className="wc-secondary" aria-expanded={simulatorOpen} onClick={()=>setSimulatorOpen(open=>!open)}>
        {simulatorOpen ? 'Hide simulator' : 'Open practice simulator'}
      </button>
      {simulatorOpen && <Suspense fallback={<p role="status">Loading simulator…</p>}><WorkshopSimulator initialPreset={simulation.preset}/></Suspense>}
    </section>}
    <button className="wc-secondary" type="button" onClick={openPracticeNotes}>Add practice notes</button></>,
    artifact: <><p>{artifact}</p>
      {project && <p className="wc-exercise">Apply the assignment to <strong>{project.name}</strong>. Use your project records where they fit the task, and label any fictional training inputs.</p>}
      <h3>Hand-off</h3><p>Save the artifact with its starting inputs, the version you tested, and one open issue a reviewer can check. Keep the worked case alongside it if you used a classroom assumption.</p>
      <button className="wc-secondary" type="button" onClick={openPracticeNotes}>Open notes</button></>,
    advanced: advanced && <><p>{advanced[1]}</p>
      <fieldset className="wc-quiz">
        <legend>Which approach is better supported?</legend>
        {advancedChoices.map((option,index)=><label key={option}>
          <input type="radio" name="workshop-case" checked={choice===index} onChange={()=>{setChoice(index);setChecked(false);}}/>{option}
        </label>)}
        <button className="wc-primary" type="button" disabled={choice===undefined} onClick={()=>setChecked(true)}>Check answer</button>
        {checked && <p role="status"><strong>{choice===correct ? 'Correct.' : 'Review your choice.'}</strong> {advanced[4]}</p>}
      </fieldset></>,
    handoff: advanced && <><p>{advanced[5]}</p>
      <h3>Run the comparison</h3><p>Use the advanced case and your original project artifact. Show which input changed, and identify what you kept fixed. Include the baseline and revised result together so a reviewer can follow the comparison.</p>
      <h3>Defend the decision</h3><p>{advanced[4]} State one observation that would lead you to revise the decision. Include the source or method needed to check it.</p>
      <a className="wc-secondary" download={area.id+'-worksheet.txt'} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(worksheet)}>
        <Download size={16}/> Download worksheet
      </a></>,
    '4': <><h3>Check your work</h3><p>{criteria}</p>
      <details><summary>Review the diagnostic</summary><p>{diagnostic}</p></details>
      <p>Ask a reader to reproduce one part of your work from the hand-off. Revise any missing information that blocks the check and make a note of what changed.</p>
      {completed && <span className="wc-complete"><Check size={17}/> Course complete</span>}
    </>,
  };

  return <div className="wc-app">
    <main className="wc-wrap">
      <header className="wc-header">
        <CourseBack {...back}/>
        <a className="lab-site-brand wc-wordmark" href="./" aria-label="Labyrinth home"><Compass size={20}/> Labyrinth</a>
        <h1>{discipline.name} <span className="wc-current-module">/ {area.name}</span></h1>
        <div className="wc-toolbar">
          <button className="wc-rating-link" type="button" onClick={()=>{selectTab('reviews');requestAnimationFrame(()=>document.getElementById('wc-tab-reviews')?.scrollIntoView({block:'center'}));}}>
            <Star size={16}/> Leave a rating
          </button>
          <details className="wc-header-popover">
            <summary aria-label="Your progress"><Trophy size={19}/><span>Your progress</span><ChevronDown size={13}/></summary>
            <div className="wc-progress">
              <progress value={unitsDone.length} max={lectures.length} aria-label="Course progress"/>
              <span>{unitsDone.length} of {lectures.length} complete</span>
            </div>
          </details>
          <button type="button" className="wc-header-button" onClick={shareLecture}>Share <Share2 size={15}/></button>
          <details className="wc-header-popover wc-header-menu">
            <summary className="wc-header-button" aria-label="More options"><MoreVertical size={20}/></summary>
            <div>
              <a href={workshopCourseHref(discipline.id,undefined,project?.id)}>{discipline.name} overview</a>
              <a href="?view=workshop">Workshop</a><a href="?view=progress">My journey</a>
            </div>
          </details>
        </div>
      </header>
      {shareStatus && <div className="wc-share-status" role="status">{shareStatus}<button type="button" aria-label="Dismiss message" onClick={()=>setShareStatus('')}><X size={16}/></button></div>}
      <div className="wc-grid" data-curriculum={curriculumOpen} data-mobile-curriculum={mobileCurriculum}>
        <nav className="wc-outline" id="wc-curriculum" aria-label="Curriculum">
          <div className="wc-outline-bar"><header>
            <div className="wc-side-tabs">
              <button type="button" aria-pressed={!studyGuide} onClick={()=>setStudyGuide(false)}>Course content</button>
              <button type="button" aria-pressed={studyGuide} onClick={()=>setStudyGuide(true)}><Sparkles size={15}/> Study assistant</button>
            </div>
            <button type="button" aria-label="Close course content" onClick={()=>{setCurriculumOpen(false);setMobileCurriculum(false);}}><X size={17}/></button>
          </header>
          </div>
          <details className="wc-module-picker">
            <summary>Course order <ChevronDown size={16}/></summary>
            <CourseOutline discipline={discipline} project={project?.id} active={area.id}/>
          </details>
          {studyGuide ? <div className="wc-study-guide">
            <h2>{current.name}</h2>
            <details><summary>What should I understand?</summary><p>{current.id==='advanced' && advanced ? advanced[4] : concept}</p></details>
            <details><summary>What should I check?</summary><p>{current.id==='diagnostic' && diagnostic ? diagnostic : criteria}</p></details>
            <button type="button" className="wc-secondary" onClick={openPracticeNotes}>Open notes</button>
          </div> : <>
          {visibleGroups.map(group=><details key={group.name} open={!!query || group.ids.includes(current.id) || undefined}>
            <summary><span><strong>Section {courseGroups.findIndex(item=>item.name===group.name)+1}: {group.name}</strong>
              <small>{group.ids.filter(id=>unitsDone.includes(id)).length}/{group.ids.length} | {lectures.filter(unit=>group.ids.includes(unit.id)).reduce((minutes,unit)=>minutes+unit.minutes,0)} min</small>
            </span><ChevronDown size={16}/></summary>
            <ol>{group.visibleIds.map(id=>{
              const index=fullCourse.indexOf(id);
              const unit=lectures[index];
              const done=unitsDone.includes(id);
              return <li key={id} data-current={section===index}>
                <button className="wc-check" type="button" aria-label={'Mark ' + unit.name + (done?' incomplete':' complete')}
                  aria-pressed={done} onClick={()=>toggleUnit(index)}>{done && <Check size={15}/>}</button>
                <div>
                  <button className="wc-unit" type="button" aria-current={section===index?'step':undefined} onClick={()=>navigate(index)}>
                    <span>{index+1}. {unit.name}</span>
                  </button>
                  <div className="wc-unit-meta"><small><unit.icon size={14}/>{unit.minutes} min</small>
                    {['3','artifact','handoff'].includes(id) && <a href={worksheetHref} download={area.id+'-worksheet.txt'}><FolderOpen size={14}/> Resources</a>}
                  </div>
                </div>
              </li>;
            })}</ol>
          </details>)}
          {!visibleGroups.length && <p className="wc-no-results">No lectures match.</p>}
          </>}
        </nav>
        <div className="wc-player">
          <LecturePlayer title={current.name ?? area.name} posterSrc={import.meta.env.BASE_URL+'workshop-photos/'+discipline.id+'.jpg'}
            index={section} total={lectures.length} minutes={current.minutes}
            open={lectureOpen} onOpen={setLectureOpen} onNavigate={navigate} complete={unitComplete} onComplete={()=>toggleUnit(section)}>
              {course ? <>
                {course.lectures[section].body}
                {course.lectures[section].practice && <button className="wc-secondary" type="button" onClick={openPracticeNotes}>Open notes</button>}
              </> : lessons[current.id]}
              {status && <p role="status">{status}</p>}
          </LecturePlayer>
          <nav className="wc-module-navigation" aria-label="Module navigation">
            {previous && <a className="wc-previous-module" href={workshopCourseHref(discipline.id,previous.id,project?.id)}>
              <ArrowLeft size={16} aria-hidden="true"/> <span>Previous module <strong>{previous.name}</strong></span>
            </a>}
            <a className="wc-module-position" href={workshopCourseHref(discipline.id,undefined,project?.id)}
              aria-label={'Module '+(moduleIndex+1)+' of '+modules.length+' · View all modules'}>
              Module {moduleIndex+1} of {modules.length}
            </a>
            {next && <a className="wc-next-module" href={workshopCourseHref(discipline.id,next.id,project?.id)}>
              <span>Next module <strong>{next.name}</strong></span> <ArrowRight size={16} aria-hidden="true"/>
            </a>}
          </nav>
        </div>
          <section className="wc-course-info" aria-label="Course details">
            <div className="wc-tab-strip">
            <button type="button" className="wc-mobile-curriculum" aria-controls="wc-curriculum" aria-expanded={mobileCurriculum} onClick={()=>setMobileCurriculum(open=>!open)}>
              Course content
            </button>
            {!curriculumOpen && <button type="button" className="wc-open-curriculum" aria-controls="wc-curriculum" aria-expanded={curriculumOpen} onClick={()=>setCurriculumOpen(true)}>
              <List size={17}/> Course content
            </button>}
            <div className="wc-tabs" role="tablist" aria-label="Course details">
              {courseTabs.map(([id,label], index) => <button key={id} type="button" role="tab" id={'wc-tab-' + id}
                aria-label={id==='search'?'Search':undefined}
                aria-selected={tab === id} aria-controls={'wc-panel-' + id} tabIndex={tab === id ? 0 : -1}
                onClick={()=>selectTab(id)} onKeyDown={event=>{
                  const offsets = {ArrowLeft:-1, ArrowRight:1};
                  const step = offsets[event.key as keyof typeof offsets];
                  if (!step && event.key !== 'Home' && event.key !== 'End') return;
                  event.preventDefault();
                  const next = courseTabs[event.key==='Home' ? 0 : event.key==='End' ? courseTabs.length-1 : (index+step+courseTabs.length)%courseTabs.length][0];
                  selectTab(next);
                  document.getElementById('wc-tab-' + next)?.focus();
                }}>{id==='search'?<Search size={17}/>:label}</button>)}
            </div>
            </div>
            {courseTabs.map(([id]) => <div key={id} role="tabpanel" id={'wc-panel-' + id} aria-labelledby={'wc-tab-' + id} hidden={tab !== id}>
              {tab === id && <>
                {id === 'search' && <><h2>Search course content</h2>
                  <input type="search" className="wc-course-search" aria-label="Search course content" placeholder="Find a lecture" value={search}
                    onChange={event=>setSearch(event.currentTarget.value)}/>
                  {query && (visibleGroups.length ? <ul className="wc-search-results">{visibleGroups.flatMap(group=>group.visibleIds.map(id=>{
                    const index=fullCourse.indexOf(id);
                    return <li key={id}><button type="button" onClick={()=>navigate(index)}>{lectures[index].name} <ArrowRight size={15}/></button></li>;
                  }))}</ul> : <p>No lectures match.</p>)}
                </>}
                {id === 'overview' && <><h2>{course?.description ?? concept}</h2>
                  <dl className="wc-course-meta"><div><dt>Sections</dt><dd>{courseGroups.length}</dd></div>
                    <div><dt>Lectures</dt><dd>{lectures.length}</dd></div>
                    <div><dt>Estimated study time</dt><dd>{studyMinutes>=60 ? Math.floor(studyMinutes/60)+' hr ' : ''}{studyMinutes%60} min with practice</dd></div></dl>
                  <h3>What you’ll learn</h3>{course ? <ul>{course.outcomes.map(outcome=><li key={outcome}>{outcome}</li>)}</ul> : <p>{area.practice}</p>}
                  {resumeIndex>0 && section===0
                    ? <button className="wc-secondary" type="button" onClick={()=>navigate(resumeIndex)}><BookOpen size={16}/> Resume lecture {resumeIndex+1}</button>
                    : <button className="wc-secondary" type="button" onClick={()=>navigate(section)}><BookOpen size={16}/> Read {current.name}</button>}</>}
                {id === 'questions' && <><h2>Classroom Q&amp;A</h2><dl className="wc-faq">
                  <dt>What should I watch for?</dt><dd>{commonError}</dd>
                  <dt>How can I check my work?</dt><dd>{criteria}</dd>
                </dl></>}
                {id === 'notes' && <><h2>Notes</h2><label className="wc-notes">Practice notes
                  <textarea value={answer} maxLength={4000} onChange={event=>setAnswer(event.currentTarget.value)}/>
                </label><button className="wc-secondary" type="button" onClick={saveNotes}>Save notes</button></>}
                {id === 'announcements' && <><h2>Course updates</h2><article>
                  <h3>{course ? 'Cultural history capstone' : 'Advanced case and project assignment'}</h3>
                  <p>{course ? 'Finish with an evidence packet, illustrated account, revision log, and hand-off for a conservation partner.' : 'The final section adds a decision check and an assignment that applies the same method to a second situation.'}</p>
                </article></>}
                {id === 'reviews' && <><h2>Your course review</h2><form className="wc-review" onSubmit={saveReview}>
                  <label>Rating<select required value={review.rating} onChange={event=>setReview({...review,rating:event.currentTarget.value})}>
                    <option value="">Choose a rating</option>
                    {[5,4,3,2,1].map(rating=><option key={rating} value={rating}>{rating} {rating===1?'star':'stars'}</option>)}
                  </select></label>
                  <label>Review<textarea maxLength={1500} value={review.text} onChange={event=>setReview({...review,text:event.currentTarget.value})}/></label>
                  <button type="submit" className="wc-secondary">Save review</button>
                </form></>}
                {id === 'tools' && <><h2>Learning tools</h2>
                  <p>{lectures.length-unitsDone.length} lectures left · {lectures.filter(unit=>!unitsDone.includes(unit.id)).reduce((total,unit)=>total+unit.minutes,0)} min of estimated study time</p>
                  <ul className="wc-study-list">{courseGroups.map(group=><li key={group.name}>
                    <span>{group.name}</span>
                    <progress value={group.ids.filter(id=>unitsDone.includes(id)).length} max={group.ids.length} aria-label={group.name+' progress'}/>
                  </li>)}</ul>
                  <a className="wc-secondary" download={area.id+'-worksheet.txt'} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(worksheet)}>
                    <Download size={16}/> Download worksheet
                  </a></>}
                {tabStatus && <p role="status">{tabStatus}</p>}
              </>}
            </div>)}
          </section>
      </div>
    </main>
  </div>;
}
