import {archiveKey, readJourneyList, saveJourneyList} from './journey-profile-storage';
import {ArchiveJournal} from './archive-journal';
import {ArchiveConnections} from './archive-connections';
import {featuredJobs} from './conservation-market-catalog';
import {newsroomStories} from './newsroom-data';
import {newsImages} from './newsroom-images';
import {useEffect,useMemo,useRef,useState} from 'react';
import {ArrowUpRight,ArrowRight,ArrowLeft,Search,X,Plus,Bookmark,Globe2,Leaf,Trees,Radio,Check,Pause,Play,Network,Grid2X2,GalleryHorizontalEnd} from 'lucide-react';
import type {BayRecord} from './chesapeake-data';
import {RecordStamp} from './conservation-panel';
import {World} from './homepage';
import {ArchiveEntryPhoto,ArchiveRecordArt} from './archive-record-art';
import {archiveDestinations} from './primary-navigation';
import {SavedEntriesStrip} from './saved-entries-strip';
import './archive-reference.css';
import './archive-elements.css';

const pageSize=12;
const recordSearch=(record:BayRecord)=>[record.name,record.latin,record.area,record.tag,record.desc,record.status].join(' ').toLowerCase();
const newsPreviewIds=['squid','pace','turtles'];
const newsPreviews=newsPreviewIds.flatMap(id=>newsroomStories.filter(story=>story.id===id));

const guides=[
 {id:'observe',category:'Observation',title:'Find a subject',text:'Start with the subject, then inspect its physical form, setting and source material.',body:'An archive entry brings together descriptions, measurements and available media. Start with the overview, follow the section navigation, and inspect the evidence attached to an object. The available material differs by entry; a schematic, a photograph and a measured specimen are different kinds of evidence.',icon:Search},
 {id:'connect',category:'Connections',title:'Trace relationships',text:'Move between a subject, its surroundings and the tools used to study it.',body:'The connection view displays the links recorded between entries. These are thematic relationships, not a claim that two subjects occupy the same place. Select an entry in the diagram to open its full account, then follow its related records.',icon:Network},
 {id:'evidence',category:'Source literacy',title:'Inspect primary sources',text:'Keep dates, methods and provenance beside the story.',body:'Every measurement needs a subject, unit, date and geographical scope. Annual assessments and station observations are not interchangeable. The source panel preserves links to the responsible organizations, and each full entry includes its detailed provenance and qualifications.',icon:Radio},
 {id:'compare',category:'Comparison',title:'Compare records',text:'Put up to three entries side by side without losing their context.',body:'Use Compare on any entry to build a side-by-side view. Compare subject types, descriptions, locations, sources and indicators. Values with different units are presented separately and must not be interpreted as a common score.',icon:Grid2X2},
 {id:'save',category:'Your archive',title:'Saved entries',text:'Save entries and pick up where you left off.',body:'The bookmark control stores entry IDs in this browser, using the same saved list as the homepage. No account, email address or subscription is required. Saved items are local to this device; clearing browser storage removes them.',icon:Bookmark}
];
type Panel={kind:'record';id:string}|{kind:'guide';id:string}|{kind:'search'}|{kind:'compare'}|{kind:'sources'};
function readSaved() { return readJourneyList(archiveKey,'archive'); }
export function ReferenceArchive({records,onOpen}:{records:BayRecord[];onOpen:(record:BayRecord)=>void}){
 const [query,setQuery]=useState(''),[filter,setFilter]=useState('All'),[layout,setLayout]=useState(()=>new URLSearchParams(location.search).has('graph')?'Connections':'Grid'),[saved,setSaved]=useState(readSaved),[compare,setCompare]=useState<string[]>([]),[panel,setPanel]=useState<Panel|null>(null),[toast,setToast]=useState(''),[paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
 const dialog=useRef<HTMLDialogElement>(null),lineup=useRef<HTMLDivElement>(null),features=useRef<HTMLDivElement>(null),root=useRef<HTMLDivElement>(null),focusBefore=useRef<HTMLElement|null>(null);
 const [page,setPage]=useState(0);
 const filtered=useMemo(()=>records.filter(record=>
  (filter==='All'||filter==='Saved'&&saved.includes(record.id)||record.type===filter)
  && recordSearch(record).includes(query.trim().toLowerCase())),[records,filter,saved,query]);
 const pageCount=Math.ceil(filtered.length/pageSize);
 const visiblePage=Math.min(page,Math.max(0,pageCount-1));
 const cards=layout==='Grid'?filtered.slice(visiblePage*pageSize,(visiblePage+1)*pageSize):filtered;
 const chosen=records.filter(r=>compare.includes(r.id));
 useEffect(()=>{if(!panel)return;focusBefore.current=document.activeElement as HTMLElement;const el=dialog.current;el?.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{el?.close();document.body.style.overflow=old;focusBefore.current?.focus()}},[panel?.kind,panel&&'id'in panel?panel.id:'']);
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();setPanel({kind:'search'})}};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)},[]);
 useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t)},[toast]);
 useEffect(()=>{const el=root.current;if(!el)return;const observer=new IntersectionObserver(items=>items.forEach(i=>i.target.classList.toggle('ar-in-view',i.isIntersecting)),{threshold:.12});el.querySelectorAll('.ar-reveal').forEach(n=>observer.observe(n));return()=>observer.disconnect()},[]);
 function chooseLayout(name:string){
  const url=new URL(location.href);
  if(name==='Connections')url.searchParams.set('graph',url.searchParams.get('graph')||'all');
  else url.searchParams.delete('graph');
  history.replaceState(history.state,'',url);
  setLayout(name);
 }
 function useTool(id:string){if(id==='observe')setPanel({kind:'search'});else if(id==='evidence')setPanel({kind:'sources'});else if(id==='compare')setPanel({kind:'compare'});else if(id==='save')chooseFilter('Saved');else{setPage(0);setFilter('All');setQuery('');chooseLayout('Connections');scroll('ar-lineup')}}
 function scroll(id:string){document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})}
 function chooseFilter(value:string){setPage(0);setFilter(value);setQuery('');scroll('ar-lineup')}
 function save(id:string){const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];setSaved(next);try{saveJourneyList(archiveKey,'archive',next);setToast(next.includes(id)?'Saved to your archive':'Removed from saved entries')}catch{setToast('Saved for this session; browser storage is unavailable')}}
 function toggleCompare(id:string){if(compare.includes(id))setCompare(compare.filter(x=>x!==id));else if(compare.length<3)setCompare([...compare,id]);else setToast('Compare up to three entries. Remove one to add another.')}
 function openRecord(r:BayRecord){setPanel(null);onOpen(r)}
 function slide(ref:typeof lineup,direction:number){ref.current?.scrollBy({left:direction*(ref.current.clientWidth*.8),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 const activeRecord=panel?.kind==='record'?records.find(r=>r.id===panel.id):null,guide=panel?.kind==='guide'?guides.find(g=>g.id===panel.id):null;
 return <div className="reference-archive" ref={root}>
 <nav className="ar-localnav" aria-label="Archive navigation">
  <a href="?view=archive" className="ar-wordmark">Archive<span>by Labyrinth</span></a>
  <div className="ar-nav-destinations">
   {archiveDestinations.map(link=><a key={link.label} href={link.href}>{link.label}</a>)}
  </div>
  <div className="ar-nav-utilities">
   <button type="button" aria-label="Search archive" onClick={()=>setPanel({kind:'search'})}><Search size={18}/></button>
   <button type="button" aria-label="Show saved entries" onClick={()=>chooseFilter('Saved')}><Bookmark size={18}/><span>{saved.length||''}</span></button>
  </div>
 </nav>
 <section className="ar-lineup-section" id="ar-lineup"><div className="ar-section-heading"><h1>Entries</h1><button className="ar-text-link" onClick={()=>setPanel({kind:'compare'})}>Compare entries <ArrowUpRight size={16}/></button></div>
 <div className="ar-category-strip" role="group" aria-label="Archive categories">{[{v:'All',name:'All entries',icon:Globe2},{v:'Species',name:'Species',icon:Leaf},{v:'Habitat',name:'Regions',icon:Trees},{v:'Asset',name:'Tools',icon:Radio},{v:'Saved',name:'Saved',icon:Bookmark}].map(c=><button key={c.v} aria-pressed={filter===c.v} onClick={()=>{setPage(0);setFilter(c.v);setQuery('')}}><c.icon size={29} strokeWidth={1.2}/><span>{c.name}</span><small>{c.v==='All'?records.length:c.v==='Saved'?records.filter(r=>saved.includes(r.id)).length:records.filter(r=>r.type===c.v).length}</small></button>)}</div>
 <div className="ar-browse-toolbar"><label className="ar-inline-search"><Search size={18}/><input aria-label="Filter archive entries" value={query} onChange={e=>{setPage(0);setQuery(e.target.value)}} placeholder="Search entries"/>{query&&<button aria-label="Clear archive search" onClick={()=>{setPage(0);setQuery('')}}><X size={15}/></button>}</label><div className="ar-segmented" role="group" aria-label="Archive layout">{[{name:'Grid',icon:Grid2X2},{name:'Gallery',icon:GalleryHorizontalEnd},{name:'Connections',icon:Network}].map(v=><button key={v.name} aria-pressed={layout===v.name} onClick={()=>chooseLayout(v.name)}><v.icon size={15}/>{v.name}</button>)}</div></div>
 <p className="ar-result-count" role="status">{filtered.length} {filtered.length===1?'entry':'entries'}{filter==='Saved'?' saved on this device':''}</p>
 {layout==='Connections'&&<ArchiveConnections records={filtered} initialFocus={new URLSearchParams(location.search).get("graph")||undefined} onOpen={openRecord} onPreview={record=>setPanel({kind:'record',id:record.id})}/>}
 {layout!=='Connections'&&<div className={'ar-records '+(layout==='Gallery'?'ar-horizontal':'')} ref={lineup}>{cards.map(r=><article className="ar-record" key={r.id}><button className="ar-record-visual" aria-label={'Preview '+r.name} onClick={()=>setPanel({kind:'record',id:r.id})}><ArchiveRecordArt id={r.id}/></button><button className="ar-bookmark" aria-pressed={saved.includes(r.id)} aria-label={(saved.includes(r.id)?'Unsave ':'Save ')+r.name} onClick={()=>save(r.id)}><Bookmark size={18} fill={saved.includes(r.id)?'currentColor':'none'}/></button><div className="ar-record-copy"><p className="ar-eyebrow">{r.reference?.status ?? (r.type==='Asset'?'Tool':r.type==='Habitat'?'Region':r.type)}</p><h3>{r.name}</h3><p className="ar-latin">{r.latin}</p><div className="ar-record-actions"><button className="ar-pill" onClick={()=>openRecord(r)}>Explore entry</button><button className="ar-preview-link" onClick={async()=>{const url=new URL(location.href);url.search='?entry='+r.id;url.hash='';try{await navigator.clipboard.writeText(url.href);setToast('Entry link copied')}catch{setToast('Copy unavailable. Open the entry and copy its address.')}}}>Copy entry link <ArrowUpRight size={14}/></button></div><div className="ar-record-meta"><span>{r.area}</span><button aria-pressed={compare.includes(r.id)} onClick={()=>toggleCompare(r.id)}>{compare.includes(r.id)?<Check size={14}/>:<Plus size={14}/>}Compare</button></div></div></article>)}</div>}
 {layout==='Grid'&&pageCount>1&&<div className="ar-pagination" role="group" aria-label="Entry pages">
  <button type="button" disabled={visiblePage===0} onClick={()=>{setPage(visiblePage-1);scroll('ar-lineup')}}><ArrowLeft size={16}/> Previous</button>
  <span aria-live="polite">Page {visiblePage+1} of {pageCount}</span>
  <button type="button" disabled={visiblePage+1===pageCount} onClick={()=>{setPage(visiblePage+1);scroll('ar-lineup')}}>Next <ArrowRight size={16}/></button>
 </div>}
 {layout==='Gallery'&&filtered.length>0&&<div className="ar-gallery-controls"><button aria-label="Previous archive cards" onClick={()=>slide(lineup,-1)}><ArrowLeft size={18}/></button><button aria-label="Next archive cards" onClick={()=>slide(lineup,1)}><ArrowRight size={18}/></button></div>}
 {!filtered.length&&<div className="ar-empty"><h3>{filter==='Saved'?'No saved entries.':'No matching entries.'}</h3><p>{filter==='Saved'?'Use a bookmark to keep an entry on this device.':'Try a different name, place or topic.'}</p><button className="ar-pill" onClick={()=>{setFilter('All');setQuery('')}}>Show all entries</button></div>}
 </section>
 <section className="ar-feature-section" id="ar-perspectives"><div className="ar-section-heading"><h2>Research tools</h2></div><div className="ar-feature-gallery" ref={features}>{guides.map((g,i)=><button className={'ar-feature-card ar-feature-'+i} key={g.id} onClick={()=>useTool(g.id)}><h3>{({observe:"Find a subject",connect:"Trace relationships",evidence:"Inspect primary sources",compare:"Compare records",save:"Open saved entries"} as Record<string,string>)[g.id]}</h3><g.icon size={120} strokeWidth={.6}/><span className="ar-plus"><Plus size={20}/></span></button>)}</div><div className="ar-gallery-controls"><button aria-label="Previous perspectives" onClick={()=>slide(features,-1)}><ArrowLeft size={18}/></button><button aria-label="Next perspectives" onClick={()=>slide(features,1)}><ArrowRight size={18}/></button></div></section>
 <section className="ar-world-panel ar-reveal"><div className="ar-world-copy"><h2>Map</h2><p>Inspect mapped locations and their spatial context. Coverage reflects available records; connections between subjects are not geographic coordinates.</p><div className="ar-actions"><a className="ar-pill" href="?view=map">Open the map</a><button className="ar-pill ar-outline" onClick={()=>setPaused(!paused)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?'Resume globe':'Pause globe'}</button></div></div><div className="ar-world-canvas"><World showRegion={false} paused={paused} wire={false} zoom={1} assembly={100} replay={0} onSelect={()=>{location.href='?entry=SP-001#crab-category-transport'}}/></div></section>
 <section className="ar-destination-panel ar-market-panel" aria-labelledby="ar-market-title">
  <div className="ar-destination-copy">
   <h2 id="ar-market-title">Marketplace</h2>
   <a className="ar-pill" href="?view=marketplace">Browse Marketplace <ArrowRight size={16}/></a>
  </div>
  <h3 className="ar-preview-label" id="ar-role-label">Sample roles</h3>
  <ul className="ar-preview-grid ar-market-preview" aria-labelledby="ar-role-label">
   {featuredJobs.slice(0,3).map(role=><li key={role.id}>
    <role.icon size={38} strokeWidth={1.4} aria-hidden="true"/>
    <span>{role.tag}</span>
    <h4>{role.name}</h4>
   </li>)}
  </ul>
 </section>
 <section className="ar-destination-panel ar-news-panel" aria-labelledby="ar-news-title">
  <div className="ar-destination-copy">
   <h2 id="ar-news-title">News</h2>
   <a className="ar-pill" href="?view=news">Read News <ArrowRight size={16}/></a>
  </div>
  <div className="ar-preview-grid">
   {newsPreviews.map(story=><a className="ar-news-preview" key={story.id} href={'?view=news&story='+encodeURIComponent(story.id)}>
    <div className="ar-news-preview-art">
     <img src={newsImages[story.id]} alt="" loading="lazy" decoding="async" onError={event=>{event.currentTarget.hidden=true}}/>
    </div>
    <div className="ar-news-preview-copy">
     <small>{story.topic}</small>
     <h3>{story.title}</h3>
     <ArrowUpRight size={17} aria-hidden="true"/>
    </div>
   </a>)}
  </div>
 </section>
 <ArchiveJournal records={records} onOpen={onOpen}/>
 <section className="ar-evidence" id="ar-evidence"><div><h2>Sources</h2><button className="ar-pill ar-dark-pill" onClick={()=>setPanel({kind:'sources'})}>View sources <ArrowUpRight size={16}/></button></div><dl><div><dt>{records.length}</dt><dd>available entries</dd></div><div><dt>{new Set(records.map(r=>r.type)).size}</dt><dd>subject categories</dd></div><div><dt>{new Set(records.map(r=>r.source)).size}</dt><dd>primary source links</dd></div><div><dt>{records.filter(r=>saved.includes(r.id)).length}</dt><dd>saved on your device</dd></div></dl></section>
 <section className="ar-help" id="ar-help"><h2>Archive help</h2><div>{[['Where should I begin?','Every entry is an equal starting point. Browse the lineup, search for a subject or switch to Connections to see recorded relationships.'],['What do the illustrations represent?','The catalog uses original schematic illustrations to identify subjects. They are not specimen photographs, measured anatomy or exact depictions of monitoring equipment. Full records distinguish their source material.'],['Are all entries equally detailed?','Every entry has the same browsing, preview, saving and comparison controls. The depth of research and available media varies; the interface does not claim otherwise.'],['How are saved entries stored?','Bookmarks are stored in this browser, shared with the homepage. They do not sync to an account and do not subscribe you to messages.'],['Can I compare the measurements directly?','Only compare values with compatible units, methods, geographical coverage and dates. The comparison view keeps those distinctions visible.']].map(([q,a])=><details key={q}><summary>{q}<Plus size={18}/></summary><p>{a}</p></details>)}</div></section>
 <nav className="ar-essential-footer" aria-label="More in Archive">{archiveDestinations.map(link=><a key={link.label} href={link.href}>{link.label}</a>)}</nav>
 {compare.length>0&&<aside className="ar-bottom-strip" aria-label="Comparison selection"><span>{compare.length} of 3 entries selected</span><button disabled={compare.length<2} onClick={()=>setPanel({kind:'compare'})}>Compare entries <ArrowRight size={16}/></button><button onClick={()=>setCompare([])}>Clear</button></aside>}
 <SavedEntriesStrip section="archive" hidden={compare.length>0}/>
 {toast&&<div className="ar-toast" role="status">{toast}</div>}
 <dialog className={'ar-dialog '+(panel?.kind==='search'?'ar-search-dialog':'')+(panel?.kind==='compare'?' ar-compare-dialog':'')} ref={dialog} onCancel={()=>setPanel(null)} onClick={e=>{if(e.target===e.currentTarget)setPanel(null)}} aria-label={panel?.kind==='search'?'Search the archive':panel?.kind==='compare'?'Compare archive entries':activeRecord?.name||guide?.title||'Sources and provenance'}><button className="ar-dialog-close" aria-label="Close panel" onClick={()=>setPanel(null)}><X size={20}/></button>
 {panel?.kind==='search'&&<><h2>Search Archive</h2><label className="ar-modal-search"><Search/><input autoFocus aria-label="Search all archive records" placeholder="Search subjects, places and topics" value={query} onChange={e=>{setPage(0);setQuery(e.target.value)}}/>{query&&<button aria-label="Clear search" onClick={()=>{setPage(0);setQuery('')}}><X size={18}/></button>}</label><small>TOPICS</small><div className="ar-search-topics">{['Species','Habitat','Asset'].map(t=><button key={t} onClick={()=>{setPanel(null);chooseFilter(t)}}>{t==='Asset'?'Tools':t==='Habitat'?'Regions':t}</button>)}</div><small>ENTRIES</small><div className="ar-search-results">{records.filter(r=>recordSearch(r).includes(query.trim().toLowerCase())).map(r=><button key={r.id} onClick={()=>setPanel({kind:'record',id:r.id})}><ArchiveRecordArt id={r.id}/><span><strong>{r.name}</strong><small>{r.type} · {r.area}</small></span><ArrowRight size={17}/></button>)}</div>{!records.some(r=>recordSearch(r).includes(query.trim().toLowerCase()))&&<p>No matching entries. Try another subject or place.</p>}</>}
 {activeRecord&&<><ArchiveEntryPhoto id={activeRecord.id}/><p className="ar-eyebrow">{activeRecord.type} · {activeRecord.id}</p><h2>{activeRecord.name}</h2><p className="ar-modal-latin">{activeRecord.latin}</p><p>{activeRecord.desc}</p>{activeRecord.reference?.status && <p><strong>{activeRecord.reference.status}</strong></p>}
 { !activeRecord.reference && <div className="ar-modal-measure"><strong>{activeRecord.metric} <small>{activeRecord.unit}</small></strong><RecordStamp record={activeRecord}/></div>}<p className="ar-modal-note">{activeRecord.note}</p><div className="ar-actions"><button className="ar-pill" onClick={()=>openRecord(activeRecord)}>Explore full entry <ArrowUpRight size={16}/></button><button className="ar-pill ar-outline" onClick={()=>save(activeRecord.id)}>{saved.includes(activeRecord.id)?'Saved':'Save entry'}</button></div><a className="ar-source-link" href={activeRecord.source} target="_blank" rel="noreferrer">View primary source <ArrowUpRight size={14}/></a><h3>Connected entries</h3><div className="ar-related">{activeRecord.links.map(id=>records.find(r=>r.id===id)).filter((r):r is BayRecord=>!!r).map(r=><button key={r.id} onClick={()=>setPanel({kind:'record',id:r.id})}>{r.name}<ArrowRight size={16}/></button>)}</div></>}
 {guide&&<><p className="ar-eyebrow">{guide.category}</p><h2>{guide.title}</h2><guide.icon className="ar-guide-icon" size={110} strokeWidth={.8}/><p className="ar-guide-lead">{guide.text}</p><p>{guide.body}</p><button className="ar-pill" onClick={()=>{setPanel(null);if(guide.id==='connect')setLayout('Connections');if(guide.id==='save')setFilter('Saved');scroll('ar-lineup')}}>Start exploring <ArrowRight size={16}/></button></>}
 {panel?.kind==='sources'&&<><h2>Sources & provenance</h2><p>Read the responsible organization’s account for methods, geographical coverage and qualifications. Record illustrations are schematic; the source links below describe the underlying subjects and observations.</p><div className="ar-source-list">{records.map(r=><a key={r.id} href={r.source} target="_blank" rel="noreferrer"><strong>{r.name}</strong><span>{new URL(r.source).hostname}</span><ArrowUpRight size={18}/></a>)}</div></>}
 {panel?.kind==='compare'&&<><h2>Compare entries</h2><p>Select up to three entries. Different units and source scopes are not interchangeable.</p><div className="ar-compare-pickers">{records.map(r=><button key={r.id} aria-pressed={compare.includes(r.id)} onClick={()=>toggleCompare(r.id)}>{compare.includes(r.id)?<Check size={14}/>:<Plus size={14}/>} {r.name}</button>)}</div>{chosen.length>0&&<div className="ar-compare-scroll"><table><thead><tr><th scope="col">Context</th>{chosen.map(r=><th key={r.id} scope="col"><ArchiveRecordArt id={r.id}/>{r.name}</th>)}</tr></thead><tbody>{[['Type',(r:BayRecord)=>r.type],['Location',(r:BayRecord)=>r.area],['Subject',(r:BayRecord)=>r.latin],['Status or indicator',(r:BayRecord)=>r.reference?r.status:r.metric+' '+r.unit],['Scope',(r:BayRecord)=>r.desc],['Qualification',(r:BayRecord)=>r.note]].map(([name,read])=><tr key={name as string}><th scope="row">{name as string}</th>{chosen.map(r=><td key={r.id}>{(read as (r:BayRecord)=>string)(r)}</td>)}</tr>)}<tr><th scope="row">Source & date</th>{chosen.map(r=><td key={r.id}>{r.reference?r.reference.sourceName:<RecordStamp record={r}/>}<a href={r.source} target="_blank" rel="noreferrer">Primary source ↗</a></td>)}</tr></tbody></table></div>}</>}
 </dialog>
 </div>
}
