import {useEffect,useRef,useState} from 'react';
import {SiteHeader} from './primary-navigation';
import {navigateWalkthrough,walkthroughDestination} from './journey-walkthrough-state';
import './igloo-complete-home.css';

function initialFrameUrl(managed:boolean) {
  const query=new URLSearchParams(location.search);
  const params=new URLSearchParams({v:'journey-scenes'});
  if (managed) params.set('managedWalkthrough','1');
  const project=query.get('globeProject');
  if (project) params.set('project',project);
  for (const key of ['walkthroughScene','walkthroughChoosing']) {
    const value=query.get(key);
    if (value) params.set(key,value);
  }
  return './reference/igloo-complete/index.html?'+params;
}

export default function IglooCompleteHome({active,managed,route}:{active:boolean;managed:boolean;route:string}) {
  const [ready,setReady]=useState(false);
  const [error,setError]=useState('');
  const [frameUrl,setFrameUrl]=useState(()=>initialFrameUrl(managed));
  const frame=useRef<HTMLIFrameElement>(null);

  useEffect(()=>{
    if (!active) return;
    const overflow=document.body.style.overflow;
    document.title='Labyrinth — Interaction, training & exploration';
    document.body.style.overflow='hidden';
    return ()=>{document.body.style.overflow=overflow;};
  },[active]);

  useEffect(()=>{
    function receive(event:MessageEvent) {
      if (event.origin!==location.origin || event.source!==frame.current?.contentWindow ||
        event.data?.source!=='labyrinth-igloo') return;
      if (event.data.type==='ready') setReady(true);
      if (event.data.type==='error') setError('The 3D experience could not finish loading.');
      if (active && event.data.type==='navigate' && typeof event.data.href==='string') {
        const destination=walkthroughDestination(event.data.href);
        if (destination) {
          if (managed) navigateWalkthrough(destination.href);
          else location.assign(destination);
        }
      }
    }
    addEventListener('message',receive);
    return ()=>removeEventListener('message',receive);
  },[active,managed]);

  useEffect(()=>{
    if (!ready) return;
    const query=new URLSearchParams(route);
    frame.current?.contentWindow?.postMessage({
      source:'labyrinth-shell',type:'scene',active,managed,
      chapter:active?query.get('walkthroughScene'):null,
      project:active?query.get('globeProject'):null,
      choosing:active&&query.get('walkthroughChoosing')==='1',
    },location.origin);
  },[ready,active,managed,route]);

  return <main className="ig-complete" data-scene-ready={ready} data-home-active={active} inert={!active}>
    <SiteHeader/>
    <iframe ref={frame} src={frameUrl} title="Labyrinth: interactive globe and journey scenes" allow="autoplay; fullscreen"
      tabIndex={active?0:-1}/>
    {active && error && !ready && <aside className="ig-complete-error" role="alert">{error}
      <button type="button" onClick={()=>{
        setError('');
        setReady(false);
        setFrameUrl(initialFrameUrl(managed)+'&retry='+Date.now());
      }}>Retry</button>
      <a href="?view=projects">Browse projects</a>
    </aside>}
  </main>;
}
