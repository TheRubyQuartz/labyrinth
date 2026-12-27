import {ChevronDown, Compass, Menu, X} from 'lucide-react';
import {useRef} from 'react';
import {readWalkthrough} from './journey-walkthrough-state';
import {activeDeviceProfile,activeJourneyId} from './journey-profile-storage';
import './primary-navigation.css';

export const archiveDestinations = [
  {label:'Map',href:'?view=map'},
  {label:'Marketplace',href:'?view=marketplace'},
  {label:'News',href:'?view=news'},
] as const;

function currentSection(active?:string) {
  const params=new URLSearchParams(location.search);
  const view=active ?? params.get('view');
  if (view==='theology') return 'theology';
  if (view==='discernment' || view==='ethics') return 'ethics';
  if (view==='skills') return 'skills';
  if (view==='appendix' || view==='personal') return 'appendix';
  if (view==='influence') return 'social';
  if (view==='training') return 'workshop';
  if (view==='exploration') return 'archive';
  if (view==='home') return 'home';
  if (view==='social' || view==='network') return 'social';
  if (view==='progress' || view==='onboarding' || view==='login') return 'progress';
  if (view==='projects' || view==='workshop' || view==='about') return view;
  if (params.has('entry') || ['archive','map','marketplace','news'].includes(view ?? '')) return 'archive';
  return 'home';
}

function journeyContext() {
  const params=new URLSearchParams(location.search);
  const project=activeJourneyId() || params.get('journey') || params.get('project');
  return project ? '&journey='+encodeURIComponent(project) : '';
}

export function PrimaryNavigation({active}: {active?:string}) {
  const section=currentSection(active);
  const context=journeyContext();
  const profile=activeDeviceProfile();
  const guided=profile&&readWalkthrough(profile.id);
  const tabs=guided?[
    {id:'projects',label:'Projects',href:'?view=projects'},
    {id:'archive',label:'Archive',href:'?view=archive'+context},
    {id:'workshop',label:'Workshop',href:'?view=workshop'+context},
    {id:'social',label:'Network',href:'?view=social'+context},
  ]:[
    {id:'theology',label:'Theology',href:'?view=theology'},
    {id:'ethics',label:'Goodness & Evil',href:'?view=discernment'},
    {id:'social',label:'Network',href:'?view=influence'},
    {id:'workshop',label:'Workshop',href:'?view=training'},
    {id:'archive',label:'Archive',href:'?view=exploration'},
    {id:'skills',label:'Skills',href:'?view=skills'},
  ];

  return <nav className="lab-primary-tabs" aria-label="Primary navigation">
    {tabs.map(({id,label,href})=><a key={id} href={href} aria-current={section===id?'page':undefined}>{label}</a>)}
  </nav>;
}

export function SiteHeader({active}: {active?:string}) {
  const menu=useRef<HTMLDialogElement>(null);
  const context=journeyContext();
  const section=currentSection(active);
  const destinations=[
    {id:'theology',label:'Theology',href:'?view=theology',children:[{label:'Devotions',href:'?view=theology&section=Devotions'},{label:'Scripture study',href:'?view=theology&section=Scripture%20study'},{label:'Calendar',href:'?view=theology&section=Calendar'}]},
    {id:'ethics',label:'Goodness & Evil',href:'?view=discernment'},
    {id:'social',label:'Network · Influence',href:'?view=influence',children:['Inspirations','Beliefs','Sources','Steps','Successes','Allies','Rivals','Unknowns','Profiles'].map(label=>({label,href:'?view=influence&section='+encodeURIComponent(label)})).concat([{label:'Social network',href:'?view=social'+context}])},
    {id:'workshop',label:'Workshop · Training',href:'?view=training',children:['Competencies','Essences','Metaphysical','Material','Mystical','Education','Extrication','Emulation','Offshoots'].map(label=>({label,href:'?view=training&section='+encodeURIComponent(label)})).concat([{label:'Classroom and skill trees',href:'?view=workshop'+context},{label:'Conservation projects',href:'?view=projects'}])},
    {id:'archive',label:'Archive · Exploration',href:'?view=exploration',children:['Expeditions','Discoveries','Fables','Frontiers','Fictions','Tech','Lives','Worlds','Occasions'].map(label=>({label,href:'?view=exploration&section='+encodeURIComponent(label)})).concat([{label:'Research archive',href:'?view=archive'+context},...archiveDestinations.map(link=>({...link,href:link.href+context}))])},
    {id:'skills',label:'Set 2 · 24 Skills',href:'?view=skills'},
    {id:'appendix',label:'Set 3 · Structure',href:'?view=appendix',children:[{label:'Tables',href:'?view=appendix&section=Tables'},{label:'Tags',href:'?view=appendix&section=Tags'},{label:'Templates',href:'?view=appendix&section=Templates'},{label:'Private source library',href:'?view=personal'}]},
    {id:'home',label:'Interactive world',href:'?view=home'},
    {id:'progress',label:'Journey profile',href:'?view=progress'},
    {id:'about',label:'About',href:'?view=about'},
  ];

  return <header className="lab-site-header" data-section={section}>
    <a className="lab-site-brand" href="./" aria-label="Labyrinth home"><Compass size={20}/><span>Labyrinth</span></a>
    <PrimaryNavigation active={active}/>
    <div className="lab-header-actions">
      <a className="lab-journey-link" href="?view=progress" aria-current={section==='progress'?'page':undefined}>My journey</a>
      <button type="button" className="lab-menu-button" aria-label="Open all destinations" aria-haspopup="dialog"
        onClick={()=>menu.current?.showModal()}><Menu size={21}/></button>
    </div>
    <dialog className="lab-destination-dialog" aria-label="Labyrinth navigation" ref={menu} onClick={event=>{
      if (event.target===event.currentTarget) menu.current?.close();
    }}>
      <div className="lab-destination-window">
        <header><h2>Navigation</h2><button type="button" aria-label="Close navigation panel" onClick={()=>menu.current?.close()}><X size={21}/></button></header>
        <nav aria-label="All destinations">
          <ul className="lab-destinations">
            {destinations.map(({id,label,href,children})=><li key={id}>
              <a className="lab-destination-page" href={href} aria-current={section===id?'page':undefined}>{label}</a>
              {children && <details className="lab-destination-folder">
                <summary aria-label={label+' pages'}><ChevronDown size={17}/></summary>
                <ul>{children.map(link=><li key={link.label}><a href={link.href}>{link.label}</a></li>)}</ul>
              </details>}
            </li>)}
          </ul>
        </nav>
      </div>
    </dialog>
  </header>;
}
