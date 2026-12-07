import {ArrowRight,ArrowUpRight,MapPin,Network} from 'lucide-react';
import {OverviewContents} from './overview-contents';
import {ArchiveEntryBookmark} from './exploration-reference';
import {ArchiveEntryPhoto,ArchiveRecordArt} from './archive-record-art';
import type {BayRecord} from './chesapeake-data';
import type {ArchiveReference} from './archive-reference-catalog';

export function ArchiveResearchEntry({entry, related, onOpen, onBack}: {
  entry:ArchiveReference; related:BayRecord[]; onOpen:(record:BayRecord)=>void; onBack:()=>void;
}) {
  const contextHeading=entry.category==='species'?'Conservation':entry.category==='region'?'What to monitor':'How to read the evidence';
  const params=new URLSearchParams(location.search);
  const journey=params.get('journey');
  const mapHref='?view=map&mapRecord='+entry.id+(journey?'&journey='+encodeURIComponent(journey):'');
  return <div className="wiki-layout ar-research-layout">
    <div className="wiki-contents">
      <OverviewContents>{link=><ul>
        <li>{link('article-title','Overview')}</li>
        <li>{link('reference-context',contextHeading)}</li>
        {related.length>0 && <li>{link('reference-related','Related records')}</li>}
        <li>{link('reference-source','Source')}</li>
      </ul>}</OverviewContents>
      <button type="button" onClick={onBack}>← Back to Archive</button>
    </div>
    <article className="wiki-article ar-research-entry">
      <div className="wiki-kicker">{entry.tag}</div>
      <h1 id="article-title" tabIndex={-1}>{entry.name}</h1>
      <ArchiveEntryBookmark key={entry.id} id={entry.id}/>
      <p className="wiki-latin">{entry.subtitle}</p>
      <ArchiveEntryPhoto id={entry.id}/>
      <div className="ar-research-overview">
        <p>{entry.overview}</p>
        <dl className="wiki-infobox">
          {entry.status && <><dt>Conservation status</dt><dd>{entry.status}</dd></>}
          <dt>{entry.category==='item'?'Used in':entry.category==='species'?'Range':'Region'}</dt><dd>{entry.scope}</dd>
        </dl>
        {entry.location && <a className="text-link" href={mapHref}><MapPin size={17}/> View region on Map <ArrowRight size={17}/></a>}
        <a className="text-link" href={'?view=archive&graph='+entry.id+(journey?'&journey='+encodeURIComponent(journey):'')}><Network size={17}/> View connections</a>
      </div>
      <section id="reference-context"><h2>{contextHeading}</h2><p>{entry.context}</p></section>
      {related.length>0 && <section id="reference-related">
        <h2>Related records</h2>
        <div className="ar-research-links">{related.map(record=><button key={record.id} type="button" onClick={()=>onOpen(record)}>
          <ArchiveRecordArt id={record.id}/><span>{record.name}</span><ArrowRight size={17}/>
        </button>)}</div>
      </section>}
      <section id="reference-source"><h2>Source</h2>
        <a className="text-link" href={entry.source} target="_blank" rel="noreferrer">{entry.sourceName}<ArrowUpRight size={17}/></a>
      </section>
    </article>
  </div>;
}
