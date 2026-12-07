import {useEffect, useState, type FormEvent, type ReactNode} from 'react';
import {ArrowRight, Bookmark, Check, MapPin, Search} from 'lucide-react';
import {
  journeyKey, mergeJourney, profileLimit, projects, readJourney, validJourney, projectReadingHref,
  type JourneyProfile, type JourneyStore, type Project,
} from './conservation-journey-data';
import {ProjectBriefing} from './project-briefing';
import JourneyDashboard from './journey-dashboard';
import JourneyOnboarding, {StartJourney} from './journey-onboarding';
import {profileProjects, progressHref} from './journey-summary';
import {SiteHeader} from './primary-navigation';
import {selectJourneySession} from './journey-profile-storage';
import photoCredits from '../public/project-photos/credits.json';
import './conservation-journey.css';

const timeOptions = ['A few minutes to start', 'One hour a week', 'A few hours a month', 'Open to a longer commitment'];
const skillOptions = ['Learning & research', 'Creative communication', 'Data & technical skills', 'Community & fieldwork', 'Still discovering'];
const guideLink = (project: Project) => `?view=projects&project=${project.id}`;
const stamp = () => new Date().toISOString();
const themes = [...new Set(projects.map(project => project.theme))].sort();
const subjects: Record<string, string> = {
  bay: 'Blue crab', 'amazon-reforestation': 'Amazon rainforest trees', amazon: 'Brazilian Amazon rainforest',
  rhino: 'Black rhinoceros', elephants: 'Elephants in Kenya', reef: 'Reef-building coral',
  'great-green-wall': 'Trees in the Sahel', borneo: 'Bornean orangutan', galapagos: 'Galápagos giant tortoise',
};
const credits: Record<string, {artist: string; license: string; file: string}> = photoCredits;

function ProjectPhoto({project, large = false, showRegion = true}: {project: Project; large?: boolean; showRegion?: boolean}) {
  const photo = credits[project.id];
  return <div className={`cj-project-photo${large ? ' cj-project-photo-large' : ''}`}>
    {photo && <img src={`./project-photos/${photo.file}`} alt={subjects[project.id]} loading={large ? 'eager' : 'lazy'}/>}
    {showRegion && <span className="cj-photo-region"><MapPin size={14} aria-hidden="true"/>{project.place}</span>}
  </div>;
}

function readInterestDraft(key: string, fallback: string[]) {
  try {
    const draft: unknown = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (Array.isArray(draft)) return [...new Set(draft.filter(id => projects.some(project => project.id === id)))];
  } catch {
    // The project picker still works with storage disabled.
  }
  return fallback;
}

function saveInterestDraft(key: string, interests?: string[]) {
  try {
    if (interests) sessionStorage.setItem(key, JSON.stringify(interests));
    else sessionStorage.removeItem(key);
  } catch {
    // The in-page selection remains available.
  }
}

function useJourney() {
  const [store, setStore] = useState(readJourney);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const refresh = () => setStore(readJourney());
    addEventListener('storage', refresh);
    addEventListener('pageshow', refresh);
    return () => {
      removeEventListener('storage', refresh);
      removeEventListener('pageshow', refresh);
    };
  }, []);

  function save(change: (current: JourneyStore) => JourneyStore) {
    try {
      const next = change(readJourney());
      localStorage.setItem(journeyKey, JSON.stringify(next));
      setStore(next);
      return true;
    } catch (error) {
      setStatus(error instanceof RangeError ? `This browser can hold up to ${profileLimit} profiles.` : 'Saving failed. Check this browser’s storage and try again.');
      return false;
    }
  }

  const profile = store.profiles.find(item => item.id === store.active);

  function update(change: (current: JourneyProfile) => Partial<JourneyProfile>) {
    if (!profile) return false;
    return save(current => ({
      ...current,
      profiles: current.profiles.map(item => item.id === profile.id ? {...item, ...change(item)} : item),
    }));
  }

  async function restore(file?: File) {
    if (!file) return;
    let backup: unknown;
    try {
      if (file.size > 12_000_000) throw new Error();
      backup = JSON.parse(await file.text());
    } catch {
      setStatus('Choose a valid Labyrinth journey backup.');
      return;
    }
    if (!validJourney(backup)) {
      setStatus('Choose a valid Labyrinth journey backup.');
      return;
    }
    const incoming = backup;
    let added = 0;
    if (save(current => {
      const next = mergeJourney(current, incoming);
      added = next.profiles.length - current.profiles.length;
      return next;
    })) setStatus(added ? `Imported ${added} ${added === 1 ? 'profile' : 'profiles'}.` : 'These profiles are already on this device.');
  }

  return {store, profile, save, update, restore, status, setStatus};
}

type Journey = ReturnType<typeof useJourney>;

function BackupInput({restore}: Pick<Journey, 'restore'>) {
  return <label>Import a journey backup
    <input type="file" accept="application/json,.json" onChange={event => {
      const file = event.currentTarget.files?.[0];
      event.currentTarget.value = '';
      void restore(file);
    }}/>
  </label>;
}

function ProfilePicker({journey}: {journey: Journey}) {
  if (!journey.store.profiles.length) return null;
  return <label>Switch device profile
    <select value={journey.store.active} onChange={event => {
      const active = event.currentTarget.value;
      if (journey.save(current => ({...current, active}))) location.replace(progressHref());
    }}>
      <option value="" disabled>Choose a profile</option>
      {journey.store.profiles.map(profile => <option value={profile.id} key={profile.id}>{profile.name}</option>)}
    </select>
  </label>;
}

function ProfileSetup({selected, journey, onCreated, focusName = false}: {selected: string[]; journey: Journey; onCreated: (id: string) => void; focusName?: boolean}) {
  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('name') ?? '').trim();
    if (!name || !selected.length) {
      journey.setStatus('Enter a display name and choose at least one project.');
      return;
    }
    const profile: JourneyProfile = {
      id: crypto.randomUUID(), name, interests: selected, active: selected[0],
      availability: String(fields.get('time')), contribution: String(fields.get('skill')),
      created: stamp(), records: {},
    };
    if (journey.save(current => {
      if (current.profiles.length >= profileLimit) throw new RangeError();
      return {...current, active: profile.id, profiles: [...current.profiles, profile]};
    })) onCreated(profile.active);
  }

  return <form className="cj-panel cj-onboarding" id="project-profile" onSubmit={create}>
    <h2>Save your projects on this device</h2>
    <p>Anyone using this browser can open your profile.</p>
    <label>Display name<input name="name" required maxLength={80} autoComplete="nickname" autoFocus={focusName}/></label>
    <details>
      <summary>Set your time and contribution preferences</summary>
      <div className="cj-two">
        <label>Time available<select name="time">{timeOptions.map(option => <option key={option}>{option}</option>)}</select></label>
        <label>How you’d like to help<select name="skill">{skillOptions.map(option => <option key={option}>{option}</option>)}</select></label>
      </div>
    </details>
    <button className="cj-primary" type="submit" disabled={!selected.length}>Create profile and open Archive <ArrowRight size={17}/></button>
  </form>;
}

function ProjectSelection({journey, isNew, starting}: {journey: Journey; isNew: boolean; starting: boolean}) {
  const profile = isNew ? undefined : journey.profile;
  const draftKey = `${journeyKey}-interests-${profile?.id ?? (isNew ? 'new' : 'guest')}${starting ? '-starting' : ''}`;
  const fromGuide = new URLSearchParams(location.search).get('interest');
  const [selected, setSelected] = useState<string[]>(() => {
    const interests = readInterestDraft(draftKey, starting ? [] : profile?.interests ?? []);
    return fromGuide && projects.some(project => project.id === fromGuide)
      ? [...new Set([...interests, fromGuide])]
      : interests;
  });
  const [search, setSearch] = useState('');
  const [theme, setTheme] = useState('');
  const [selectedOnly, setSelectedOnly] = useState(false);
  const query = search.trim().toLowerCase();
  const started = starting && profile ? profileProjects(profile).map(project => project.id) : [];
  const matches = projects.filter(project =>
    !started.includes(project.id) &&
    (!selectedOnly || selected.includes(project.id))
    && (!theme || project.theme === theme)
    && `${project.name} ${project.place} ${project.organization} ${project.summary} ${project.theme}`.toLowerCase().includes(query),
  );
  useEffect(() => saveInterestDraft(draftKey, selected), [draftKey, selected]);

  const finish = (active: string) => {
    saveInterestDraft(draftKey);
    selectJourneySession(active);
    location.assign(projectReadingHref(active));
  };
  function saveSelection() {
    if (!profile || !selected.length) return;
    if (starting) {
      const added = selected.filter(id => !started.includes(id));
      if (!added.length) return;
      if (journey.update(current => ({interests: [...new Set([...current.interests, ...added])], active: added[0]}))) {
        saveInterestDraft(draftKey);
        selectJourneySession(added[0]);
        location.assign(progressHref(added.length === 1 ? added[0] : undefined));
      }
      return;
    }
    const active = selected.includes(profile.active) ? profile.active : selected[0];
    if (journey.update(() => ({interests: selected, active}))) finish(active);
  }

  const changed = starting ? selected.length > 0 : !profile || selected.length !== profile.interests.length || selected.some(id => !profile.interests.includes(id));
  return <>
    <header className="cj-hero cj-project-intro">
      <h1 id="cj-project-heading">{starting ? 'Start a New Journey' : 'Conservation projects'}</h1>

    </header>
    <section aria-labelledby="cj-project-heading">
      <div className="cj-project-filters">
        <label className="cj-project-search">
          <Search size={19} aria-hidden="true"/>
          <input type="search" aria-label="Search projects" placeholder="Search by project, place or organization"
            value={search} onChange={event => setSearch(event.currentTarget.value)}/>
        </label>
        <select aria-label="Filter by project theme" value={theme} onChange={event => setTheme(event.currentTarget.value)}>
          <option value="">All themes</option>
          {themes.map(item => <option key={item}>{item}</option>)}
        </select>
        <button type="button" aria-pressed={selectedOnly} onClick={() => setSelectedOnly(current => !current)}>
          <Bookmark size={16}/> Selected ({selected.length})
        </button>
      </div>
      <p className="cj-project-count" role="status">{matches.length} {matches.length === 1 ? 'project' : 'projects'}</p>
      {!matches.length && <div className="cj-project-empty">
        <p>{selectedOnly && !selected.length ? 'You haven’t selected a project yet.' : starting && started.length === projects.length ? 'Every project already has a journey.' : 'No projects match your filters.'}</p>
        {starting && started.length === projects.length ? <a href={progressHref()}>View my journeys</a> : <button type="button" onClick={() => { setSearch(''); setTheme(''); setSelectedOnly(false); }}>Clear filters</button>}
      </div>}
      <div className="cj-projects">
        {matches.map(project => {
          const chosen = selected.includes(project.id);
          return <article className={`cj-project cj-${project.id}`} key={project.id} data-selected={chosen}>
            <ProjectPhoto project={project}/>
            <div className="cj-card-body">
              <small>{project.theme}</small>
              <h2><a className="cj-project-card-link" href={guideLink(project) + (isNew ? '&new=1' : '')}>{project.name}</a></h2>
              <p>{project.summary}</p>
            </div>
            <div className="cj-card-actions">
              <span aria-hidden="true">Overview <ArrowRight size={16}/></span>
              <button type="button" aria-pressed={chosen} aria-label={`Select ${project.name}`} onClick={() =>
                setSelected(current => current.includes(project.id) ? current.filter(id => id !== project.id) : [...current, project.id])}>
                {chosen ? <Check size={17}/> : <Bookmark size={17}/>} {chosen ? 'Selected' : 'Select'}
              </button>
            </div>
          </article>;
        })}
      </div>
      {changed && (selected.length > 0 || profile) && <div className="cj-selection cj-selection-tray">
        <strong aria-live="polite">{selected.length} selected</strong>
        {profile
          ? <button className="cj-primary" disabled={!selected.length} onClick={saveSelection}>{starting ? 'Start selected journeys' : 'Save and open Archive'} <ArrowRight size={17}/></button>
          : <a className="cj-primary" href="#project-profile">Set up my journey <ArrowRight size={17}/></a>}
      </div>}
      {!profile && selected.length > 0 && <ProfileSetup selected={selected} journey={journey} onCreated={finish}/>}
    </section>
  </>;
}

function ProfileSettings({journey, profile}: {journey: Journey; profile: JourneyProfile}) {
  function exportBackup() {
    const blob = new Blob([JSON.stringify(readJourney(), null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'labyrinth-journey-backup.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return <details className="cj-panel">
    <summary>Manage device profiles and backups</summary>
    <p>Anyone using this browser can open these profiles. Export a backup before clearing browser data.</p>
    <form onSubmit={event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
      if (name && journey.update(() => ({name}))) journey.setStatus('Display name saved.');
    }}>
      <label>Display name<input name="name" defaultValue={profile.name} required maxLength={80}/></label>
      <button type="submit">Save name</button>
    </form>
    <ProfilePicker journey={journey}/>
    <div className="cj-actions"><button onClick={exportBackup}>Export backup</button></div>
    <BackupInput restore={journey.restore}/>
    <button onClick={() => {
      if (journey.save(current => ({...current, active: ''}))) location.replace('?view=login');
    }}>Sign out on this device</button>
  </details>;
}

export default function ConservationJourney() {
  const journey = useJourney();
  const {profile} = journey;
  const params = new URLSearchParams(location.search);
  const route = params.get('view');
  const view = route === 'progress' || route === 'onboarding' ? route : 'projects';
  const projectId = params.get('project');
  const requested = projects.find(project => project.id === projectId);
  const personalProject = view === 'progress' && profile
    ? profileProjects(profile).find(project => project.id === projectId)
    : undefined;
  const starting = params.has('start');
  const title = view === 'onboarding' ? 'Onboarding Guide' : view === 'progress'
    ? personalProject?.name ?? 'My journey'
    : starting ? 'Start a New Journey' : requested?.name ?? 'Conservation projects';

  useEffect(() => { document.title = title + ' | Labyrinth'; }, [title]);

  let content: ReactNode;
  if (view === 'onboarding') {
    content = <JourneyOnboarding profile={profile}/>;
  } else if (view === 'projects' && starting && profile) {
    content = <StartJourney key={profile.id} profile={profile} onSaveProjects={(selected,focus)=>
      journey.update(current=>({
        interests:[...new Set([...current.interests,...selected])],
        active:focus,
      }))
    }/>;
  } else if (view === 'progress' && profile) {
    content = <>
      <JourneyDashboard key={profile.id} profile={profile} project={personalProject} onEdit={patch=>journey.update(()=>patch)} onMarkRead={id=>journey.update(current=>({records:{...current.records,[id]:{...current.records[id],learned:current.records[id]?.learned ?? stamp()}}}))}/>
      {!personalProject && <ProfileSettings key={profile.id} journey={journey} profile={profile}/>}
    </>;
  } else if (view === 'progress') {
    content = <a className="cj-primary" href="?view=login">Open device profile</a>;
  } else if (requested) {
    content = <ProjectBriefing key={requested.id} project={requested} photo={<ProjectPhoto project={requested} large showRegion={false}/>} photoCredit={credits[requested.id] && (credits[requested.id].artist+" · "+credits[requested.id].license)}/>;
  } else {
    content = <ProjectSelection journey={journey} isNew={false} starting={starting}/>;
  }

  return <div className="cj-page" data-view={view}>
    <SiteHeader active={view}/>
    <main className="cj-wrap">
      {content}
      <p className="cj-status" role="status">{journey.status}</p>
    </main>
  </div>;
}
