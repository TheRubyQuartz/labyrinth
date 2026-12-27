import {StrictMode, Suspense, lazy, useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import HomePage from './igloo-complete-home';
import {ProjectQuestLog} from './project-quest-log';
import {SavedEntriesStrip} from './saved-entries-strip';
import {activeDeviceProfile,selectJourneySession} from './journey-profile-storage';
import {journeyKey} from './conservation-journey-data';
import {navigateWalkthrough,readWalkthrough,walkthroughChange,walkthroughDestination,walkthroughRoute} from './journey-walkthrough-state';
import './globals.css';
import './site-theme.css';

const LabyrinthPurpose = lazy(() => import('./labyrinth-purpose'));
const PersonalVault = lazy(() => import('./personal-vault'));
const Projects = lazy(() => import('./conservation-journey'));
const Login = lazy(() => import('./journey-login'));
const WorkshopCourse = lazy(() => import('./workshop-course'));
const WorkshopIntro = lazy(() => import('./workshop-intro'));
const WorkshopJourney = lazy(() => import('./workshop-journey'));
const SiteAbout = lazy(() => import('./site-about'));
const ArchiveMap = lazy(() => import('./archive-map'));
const Exploration = lazy(() => import('./exploration'));
const SocialNetwork = lazy(() => import('./social-network'));
const Destinations = lazy(() => import('./labyrinth-destinations'));
const JourneyWalkthrough = lazy(() => import('./journey-walkthrough'));

function App() {
  const profile = activeDeviceProfile();
  const [route,setRoute]=useState(location.search);
  const [tour,setTour]=useState(()=>profile?readWalkthrough(profile.id):null);
  const homeOpened=useRef(false);
  const walkthroughHistory=useRef(history.state?.labyrinthWalkthrough===true);
  useEffect(() => {
    const sync = () => {
      if (activeDeviceProfile()?.id !== profile?.id) location.reload();
    };
    const storage = (event: StorageEvent) => {
      if (event.key === journeyKey || event.key === null) sync();
    };
    addEventListener('storage', storage);
    addEventListener('pageshow', sync);
    return () => { removeEventListener('storage', storage); removeEventListener('pageshow', sync); };
  }, [profile?.id]);
  useEffect(()=>{
    const syncRoute=()=>{walkthroughHistory.current=true;setRoute(location.search);};
    const syncHistory=()=>{
      if (walkthroughHistory.current || history.state?.labyrinthWalkthrough ||
        (profile && readWalkthrough(profile.id))) syncRoute();
    };
    const syncTour=()=>setTour(profile?readWalkthrough(profile.id):null);
    function click(event:MouseEvent) {
      if (!profile || !readWalkthrough(profile.id) || event.defaultPrevented || event.button!==0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link=(event.target as Element)?.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.hasAttribute('download') || link.target && link.target!=='_self' ||
        !walkthroughDestination(link.href)) return;
      event.preventDefault();
      navigateWalkthrough(link.href);
    }
    addEventListener(walkthroughRoute,syncRoute);
    addEventListener(walkthroughChange,syncTour);
    addEventListener('popstate',syncHistory);
    addEventListener('pageshow',syncTour);
    document.addEventListener('click',click);
    return ()=>{
      removeEventListener(walkthroughRoute,syncRoute);
      removeEventListener(walkthroughChange,syncTour);
      removeEventListener('popstate',syncHistory);
      removeEventListener('pageshow',syncTour);
      document.removeEventListener('click',click);
    };
  },[profile?.id]);
  const params = new URLSearchParams(location.search);
  const view = params.get('view');
  useEffect(()=>{
    const query=new URLSearchParams(route);
    const project=tour?.project ?? query.get('journey') ?? (query.get('view')==='progress'?query.get('project'):null);
    if (project) selectJourneySession(project);
  },[route,profile?.id,tour?.project]);
  if (!profile || view === 'login') return <Login/>;

  const tab = params.get('tab');
  const network = view === 'social' || view === 'network';
  const savedSection = network ? 'network' : view === 'projects' || view === 'workshop' ? view : undefined;
  let page;
  if (view === 'theology') page = <LabyrinthPurpose key={profile.id+':theology'} area="theology" profileId={profile.id}/>;
  else if (view === 'discernment') page = <LabyrinthPurpose key={profile.id+':ethics'} area="ethics" profileId={profile.id}/>;
  else if (view === 'influence') page = <LabyrinthPurpose key={profile.id+':network'} area="network" profileId={profile.id}/>;
  else if (view === 'training') page = <LabyrinthPurpose key={profile.id+':workshop'} area="workshop" profileId={profile.id}/>;
  else if (view === 'exploration') page = <LabyrinthPurpose key={profile.id+':archive'} area="archive" profileId={profile.id}/>;
  else if (view === 'skills') page = <LabyrinthPurpose key={profile.id+':skills'} area="skills" profileId={profile.id}/>;
  else if (view === 'appendix') page = <LabyrinthPurpose key={profile.id+':appendix'} area="appendix" profileId={profile.id}/>;
  else if (view === 'personal') page = <PersonalVault key={profile.id} profileId={profile.id}/>;
  else if (view === 'home') page = undefined;
  else if (view === 'projects' || view === 'progress' || view === 'onboarding') page = <Projects/>;
  else if (view === 'about') page = <SiteAbout/>;
  else if (view === 'map' && !params.has('entry')) page = <ArchiveMap/>;
  else if (view === 'workshop' && tab !== 'academy') {
    const stage = params.get('stage');
    const classroom = stage === 'classroom' || (!stage && params.has('journey') && params.get('lesson') === 'graphics');
    page = classroom ? <WorkshopCourse key={location.search}/>
      : stage === 'skills' || params.has('lesson') ? <WorkshopJourney/> : <WorkshopIntro/>;
  }
  else if (network) page = <SocialNetwork/>;
  else if (view === 'workshop') page = <Destinations/>;
  else if (params.has('entry') || view) page = <Exploration/>;
  const home=!page;
  if (home) homeOpened.current=true;
  return <>
    {(home || (tour && homeOpened.current)) && <HomePage active={home} managed={Boolean(tour)} route={route}/>}
    <Suspense fallback={<p className="lab-page-loading" role="status">Opening Labyrinth…</p>} key={route}>{page}</Suspense>
    {savedSection && <SavedEntriesStrip key={savedSection} section={savedSection}/>}
    <ProjectQuestLog/>
    {tour && <Suspense fallback={null}><JourneyWalkthrough key={profile.id} profileId={profile.id}/></Suspense>}
  </>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><Suspense fallback={<p role="status">Loading Labyrinth…</p>}><App/></Suspense></StrictMode>,
);
