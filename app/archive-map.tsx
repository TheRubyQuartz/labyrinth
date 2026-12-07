import {lazy, Suspense, useEffect, useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {records as monitoredRecords} from './chesapeake-data';
import {withArchiveReferences} from './archive-reference-catalog';
import {DeferredMapBoundary} from './deferred-map-boundary';
import type {ActivitySelection} from './map-activity';
import {SiteHeader} from './primary-navigation';
import './conservation-journey.css';
import './exploration-elements.css';

const records=withArchiveReferences(monitoredRecords).filter(record=>!record.reference || record.reference.location);
const GlobalMap=lazy(()=>import('./global-map'));

export default function ArchiveMap() {
  const [selected,setSelected]=useState<string|null>(()=>new URLSearchParams(location.search).get('mapRecord'));
  const [activity,setActivity]=useState<ActivitySelection>({speciesId:'SP-001',month:new Date().getMonth(),scale:'monthly'});
  const record=records.find(item=>item.id===selected);
  const project=new URLSearchParams(location.search).get('journey');
  const context=project?'&journey='+encodeURIComponent(project):'';
  useEffect(()=>{document.title='Map | Labyrinth';},[]);

  return <div className="cj-page xr-app xr-view-map">
    <SiteHeader active="archive"/>
    <main className="cj-wrap">
      <header className="cj-hero"><h1>Map</h1></header>
      {record && <p className="cj-context">
        <strong>{record.name}</strong>
        <a href={'?entry='+encodeURIComponent(record.id)+context}>Open Archive entry <ArrowRight size={15}/></a>
      </p>}
      <DeferredMapBoundary onReturn={()=>location.assign('?view=archive'+context)}>
        <Suspense fallback={<p role="status">Loading map…</p>}>
          <GlobalMap records={records} selected={selected} onSelect={item=>setSelected(item.id)}
            activity={activity} onActivityChange={setActivity} onOpenCalendar={()=>{
              const anchor=activity.speciesId==='SP-001'?'#crab-category-transport':'#history';
              location.assign('?entry='+encodeURIComponent(activity.speciesId)+context+anchor);
            }}/>
        </Suspense>
      </DeferredMapBoundary>
    </main>
  </div>;
}
