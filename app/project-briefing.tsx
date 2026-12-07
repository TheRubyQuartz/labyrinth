import {useEffect,type ReactNode} from 'react';
import {ArrowLeft,Leaf,MapPin,UsersRound} from 'lucide-react';
import {OverviewContents} from './overview-contents';
import {projectBriefings} from './project-briefings';
import {projectOverviews} from './project-overviews';
import type {Project} from './conservation-journey-data';
import {ArchivePhotoCredit,ArchiveRecordArt} from './archive-record-art';
import './project-briefing.css';

const leads:Record<string,string>={
  bay:'A regional restoration effort for the habitats that sustain Chesapeake Bay wildlife, from shallow grass beds to oyster reefs.',
  rhino:'Community conservancies and field teams work together to monitor and protect northwestern Namibia’s free-ranging black rhinos.',
  elephants:'Elephant research informs habitat protection and practical ways for people and elephants to share the same landscapes.',
  'great-green-wall':'A regional initiative to restore degraded drylands and strengthen the livelihoods of the people who depend on them.',
};

function dateLabel(date:string) {
  if (date.length===4) return date;
  return new Intl.DateTimeFormat(undefined,{year:'numeric',month:'long',
    ...(date.length===10?{day:'numeric'}:{}),timeZone:'UTC'}).format(new Date(date));
}

export function ProjectBriefing({project,photo,photoCredit}:{project:Project;photo:ReactNode;photoCredit?:string}) {
  const overview=projectOverviews[project.id];
  const briefing=projectBriefings[project.id];
  const related=project.archiveEntries ?? briefing?.records ?? [];
  const sources=new Map<string,string>([[project.source,project.organization]]);
  for (const update of briefing?.updates ?? []) sources.set(update.source,update.publisher+' · '+update.title);

  useEffect(()=>{
    if (!location.hash.startsWith('#project-')) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  },[project.id]);

  return <article className="pb-brief">
    <div className="cj-overview-tools">
      <OverviewContents>{link=><ul>
        <li>{link('project-overview','Overview')}</li>
        {briefing?.updates.length>0 && <li>{link('project-updates','Updates')}</li>}
        <li>{link('project-practice','Work on the ground')}</li>
        <li>{link('project-reading','Evidence and context')}</li>
        <li>{link('project-notes','Sources')}</li>
      </ul>}</OverviewContents>
      <a className="cj-project-back" href="?view=projects"><ArrowLeft size={17}/> All projects</a>
    </div>
    <header className="pb-hero" id="project-overview">
      <div className="pb-lead">
        <p className="pb-theme">{project.theme}</p>
        <h1>{project.name}</h1>
        <p className="pb-summary">{leads[project.id] ?? project.summary}</p>
      </div>
      <figure className="pb-cover">
        {photo}
        {photoCredit && <figcaption>{photoCredit}</figcaption>}
      </figure>
    </header>
    <dl className="pb-facts">
      <div><dt><MapPin size={19} aria-hidden="true"/>Region</dt><dd>{project.place}</dd></div>
      <div id="project-network"><dt><UsersRound size={19} aria-hidden="true"/>Lead and partners</dt><dd>{project.organization}</dd></div>
      <div><dt><Leaf size={19} aria-hidden="true"/>Conservation focus</dt><dd>{briefing?.subject ?? project.theme}</dd></div>
    </dl>

    {briefing?.updates.length>0 && <section className="pb-section" id="project-updates">
      <h2>Updates</h2>
      <ol className="pb-timeline">{briefing.updates.map(update=><li key={update.date+update.title}>
        <time dateTime={update.date}>{dateLabel(update.date)}</time>
        <div className="pb-update">
          <div><h3>{update.title}</h3><p>{update.summary}</p><small>{update.publisher}</small></div>
          {update.measure && <figure className="pb-measure">
            <strong>{update.measure.value}</strong><figcaption>{update.measure.label}</figcaption>
            {update.measure.fraction!==undefined && <meter aria-label={update.measure.label} min={0} max={1} value={update.measure.fraction}/>}
            <small>{update.measure.note}</small>
          </figure>}
        </div>
      </li>)}</ol>
    </section>}
    <section className="pb-section" id="project-practice">
      <h2>Work on the ground</h2>
      {overview?.focus && <p className="pb-section-lead">{overview.focus}</p>}
      {briefing && <div className="pb-methods">{briefing.methods.map(method=><article key={method.title}>
        <h3>{method.title}</h3><p>{method.body}</p>
      </article>)}</div>}
    </section>
    <section className="pb-section" id="project-reading">
      <h2>Evidence and context</h2>
      <p className="pb-section-lead">{briefing?.evidence ?? overview?.reading}</p>
      {related.length>0 && <ul className="pb-records" aria-label="Related reference summaries">
        {related.map(record=><li key={record.id}>
          <ArchiveRecordArt id={record.id}/><div><h3>{record.title}</h3><p>{record.reason}</p></div>
        </li>)}
      </ul>}
    </section>
    <section className="pb-section pb-sources" id="project-notes">
      <h2>Sources</h2>
      <ul>{[...sources].map(([url,label])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>
      {related.length>0 && <details><summary>Related image credits</summary>
        <ul>{related.map(record=><li key={record.id}><ArchivePhotoCredit id={record.id}/></li>)}</ul>
      </details>}
    </section>
  </article>;
}
