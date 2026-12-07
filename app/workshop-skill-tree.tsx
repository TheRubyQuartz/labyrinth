import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Building2, Camera, Check, ChevronRight, Clapperboard, Dumbbell, Gamepad2, HeartPulse, Leaf, Mountain, Music2, Paintbrush, Sparkles, Truck, Users} from 'lucide-react';
import {skillNodes, workshopCourseHref} from './workshop-skills';
import {areaKey, disciplineProgress, skillAreas} from './workshop-skill-areas';
import {walkthroughLocationChange} from './journey-walkthrough-state';
import './workshop-skill-tree.css';

import {activeJourneyId,readJourneyList,recordSkillStarted,skillsKey} from './journey-profile-storage';

const disciplineIcons = {
  infrastructure: Building2,
  transport: Truck,
  graphics: Camera,
  community: Users,
  health: HeartPulse,
  athletics: Dumbbell,
  modeling: Gamepad2,
  art: Paintbrush,
  ecology: Leaf,
  emergencies: Mountain,
  production: Clapperboard,
  composition: Music2,
};

function DisciplineArt({id, eager = false}: {id: string; eager?: boolean}) {
  const Icon = disciplineIcons[id as keyof typeof disciplineIcons];
  return <span className="wt-art" aria-hidden="true">
    <img src={import.meta.env.BASE_URL + 'workshop-photos/' + id + '.jpg'} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async"/>
    <span className="wt-icon"><Icon size={22} strokeWidth={1.7}/></span>
  </span>;
}

function readCompleted() { return readJourneyList(skillsKey,'skills'); }

function ProgressBar({discipline, completed}: {discipline: typeof skillNodes[number]; completed: string[]}) {
  const {done, total} = disciplineProgress(discipline.id, completed);
  return <span className="wt-progress">
    <span className="wt-progress-track">
      <progress aria-label={discipline.name + ' progress'} value={done} max={total}/>
      <span className="wt-checkpoints" aria-hidden="true">
        {Array.from({length: total}, (_, index) => <i key={index} data-complete={index < done}/>)}
      </span>
    </span>
    <span>{done} / {total}</span>
  </span>;
}

export default function WorkshopSkillTree({initialDiscipline, classroomCompleted = []}: {
  initialDiscipline?: string;
  classroomCompleted?: string[];
}) {
  const [selected, setSelected] = useState(initialDiscipline ?? '');
  const [completed, setCompleted] = useState(readCompleted);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastSelection = useRef('');
  const discipline = skillNodes.find(skill => skill.id === selected);
  const branches = discipline ? skillAreas[discipline.id] : [];
  const project = activeJourneyId();

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key?.endsWith(skillsKey) || event.key === null) setCompleted(readCompleted());
    }
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (discipline && lastSelection.current) heading.current?.focus();
    if (!discipline && lastSelection.current) document.getElementById('discipline-' + lastSelection.current)?.focus();
  }, [discipline]);

  useEffect(() => {
    if (selected) recordSkillStarted(selected);
  }, [selected]);

  function selectDiscipline(id:string) {
    const url=new URL(location.href);
    url.searchParams.set('stage',id?'tree':'skills');
    if (id) url.searchParams.set('lesson',id);
    else url.searchParams.delete('lesson');
    history.replaceState(history.state,'',url);
    setSelected(id);
    dispatchEvent(new Event(walkthroughLocationChange));
  }

  if (!discipline) return <section className="wt-root" aria-label="Workshop disciplines">
    <ul className="wt-directory">
      {skillNodes.map(skill => <li key={skill.id}>
        <button type="button" className="wt-discipline" id={'discipline-' + skill.id} onClick={() => {
          lastSelection.current = skill.id;
          selectDiscipline(skill.id);
        }}>
          <DisciplineArt id={skill.id}/>
          <span className="wt-discipline-main">
            <span className="wt-discipline-name">{skill.name}<ChevronRight size={18} aria-hidden="true"/></span>
            <ProgressBar discipline={skill} completed={completed}/>
          </span>
        </button>
      </li>)}
    </ul>
  </section>;

  return <section className="wt-root" aria-labelledby="wt-tree-heading">
    <button className="wt-back" type="button" onClick={() => {
      selectDiscipline('');
    }}><ArrowLeft size={17}/> All disciplines</button>
    <header className="wt-tree-header">
      <DisciplineArt id={discipline.id} eager/>
      <div className="wt-tree-label">
        <h2 id="wt-tree-heading" ref={heading} tabIndex={-1}>{discipline.name}</h2>
        <ProgressBar discipline={discipline} completed={completed}/>
      </div>
    </header>
    <ul className="wt-branches" aria-label={discipline.name + ' branches'}>
      {branches.map(group => <li key={group.name}>
        <h3><span className="wt-branch-node" aria-hidden="true"/>{group.name}</h3>
        <ul className="wt-branch-layout">{group.areas.map((item,index) => {
          const done = completed.includes(areaKey(discipline.id, item.id));
          const endOfRow = index % 3 === 2 || index === group.areas.length - 1;
          return <li key={item.id} data-row-end={endOfRow}>
            <a href={workshopCourseHref(discipline.id,item.id,project)} data-complete={done}>
              <span className="wt-area-node">{done ? <Check size={19} aria-label="Complete"/> : <Sparkles size={17} aria-hidden="true"/>}</span>
              <span>{item.name}</span>
            </a>
          </li>;
        })}</ul>
      </li>)}
    </ul>
    <a className="wt-classroom" href={workshopCourseHref(discipline.id,undefined,project)}>
      {classroomCompleted.includes(discipline.id) ? 'Review classroom' : 'Open classroom'} <ArrowRight size={17}/>
    </a>
  </section>;
}
