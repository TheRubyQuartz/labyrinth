import {archiveKey,readJourneyList,saveJourneyList} from './journey-profile-storage';
import {featuredJobs} from './conservation-market-catalog';
import {EducationMarketHero,EducationMarketSections,MarketCategoryStrip} from './education-market';
import {StoreRailControls} from './store-rail-controls';
import {useEffect,useRef,useState} from 'react';
import {Search,ArrowUpRight,Bookmark,X,Leaf,ShoppingBag,Layers,MapPin} from 'lucide-react';
import type {BayRecord} from './chesapeake-data';
import './exploration-reference.css';

export function DestinationIntro({kind}:{kind:'map'|'marketplace'|'news'}) {
  const title = {map:'Atlas',marketplace:'Marketplace',news:'Conservation news'}[kind];
  return <header className={'xr-intro xr-'+kind}><h1>{title}</h1></header>;
}

export function CrabEntryHero(){return <header className="xr-crab-hero xr-research-cover"><img src={`${import.meta.env.BASE_URL}blue-crab-research-cover-v2.png`} alt="Artistic underwater illustration of a blue crab"/></header>}

export {ConservationNewsroom as ReferenceNews} from './conservation-newsroom';

type Listing={id:number;type:string;name:string;text:string;price:string;area:string;record:string;tag:string};
export function ReferenceMarket({listings,records,onNavigate}:{listings:Listing[];records:BayRecord[];onNavigate:(view:string,id?:string)=>void}){const [compare,setCompare]=useState<number[]>([]);const [category,setCategory]=useState(()=>{const value=new URLSearchParams(location.search).get('category');return ['Task','Products','Supplies'].includes(value||'')?value!:'All'}),[query,setQuery]=useState(''),[saved,setSaved]=useState<number[]>(()=>{try{const value=JSON.parse(localStorage.getItem('labyrinth-market-saved')||'[]');return Array.isArray(value)?value.map(v=>v.id).filter(v=>typeof v==='number'):[]}catch{return []}}),[active,setActive]=useState<Listing|null>(null),[savedOnly,setSavedOnly]=useState(false);const dialog=useRef<HTMLDialogElement>(null);const before=useRef<HTMLElement|null>(null);useEffect(()=>{if(!active)return;before.current=document.activeElement as HTMLElement;dialog.current?.showModal();return()=>{dialog.current?.close();before.current?.focus()}},[active]);const shown=listings.filter(l=>(category==='All'||l.type===category)&&(!savedOnly||saved.includes(l.id))&&`${l.name} ${l.area} ${l.tag}`.toLowerCase().includes(query.toLowerCase()));const save=(id:number)=>setSaved(v=>{const next=v.includes(id)?v.filter(x=>x!==id):[...v,id];try{localStorage.setItem('labyrinth-market-saved',JSON.stringify(listings.filter(l=>next.includes(l.id))))}catch{}return next});return <section className="xr-store"><div className="xr-store-notice">Sample roles</div><EducationMarketHero/><MarketCategoryStrip/><div className="xr-store-toolbar"><h2>Featured roles</h2><label><Search size={17}/><input aria-label="Search marketplace" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search tools and opportunities"/></label><button aria-pressed={savedOnly} onClick={()=>setSavedOnly(!savedOnly)}><Bookmark size={17}/>Saved ({saved.length})</button></div><div className="xr-products">{shown.map(l=><article key={l.id}><span>{l.type} · {l.tag}</span><h3>{l.name}</h3><p>{l.price}</p><button className="xr-product-art" aria-label={'Inspect '+l.name} onClick={()=>setActive(l)}>{(()=>{const Icon=featuredJobs.find(j=>j.id===l.id)?.icon||Layers;return <Icon aria-hidden="true"/>})()}<small>ROLE ILLUSTRATION</small></button><p>{l.text}</p><span className="xr-product-location">{l.area}</span><div className="xr-product-actions"><button onClick={()=>setActive(l)}>View details ↗</button><button aria-pressed={saved.includes(l.id)} onClick={()=>save(l.id)}>{saved.includes(l.id)?'Saved ✓':'Save listing'}</button></div></article>)}</div><StoreRailControls/>{!shown.length&&<div className="xr-empty">No matching listings. <button onClick={()=>{setQuery('');setCategory('All');setSavedOnly(false)}}>Reset filters</button></div>}<EducationMarketSections/><section className="dn-market-compare" id="market-compare"><h2>Compare listings</h2><p>Compare up to three featured role briefs. These are examples, not verified vacancies.</p><div>{listings.map(l=><button key={l.id} aria-pressed={compare.includes(l.id)} onClick={()=>setCompare(v=>v.includes(l.id)?v.filter(id=>id!==l.id):v.length<3?[...v,l.id]:v)}>{compare.includes(l.id)?'✓ ':''}{l.name}</button>)}</div>{compare.length>0&&<div className="dn-table-wrap"><table><thead><tr><th>Listing</th>{listings.filter(l=>compare.includes(l.id)).map(l=><th key={l.id}>{l.name}</th>)}</tr></thead><tbody>{['type','price','area','tag'].map(field=><tr key={field}><th>{field==='tag'?'Focus':field.charAt(0).toUpperCase()+field.slice(1)}</th>{listings.filter(l=>compare.includes(l.id)).map(l=><td key={l.id}>{String(l[field as keyof Listing])}</td>)}</tr>)}</tbody></table></div>}</section><div className="xr-store-benefits" id="market-legacy-benefits"><article><MapPin/><h3>Connected to place.</h3><p>Inspect each listing’s regional context on the map.</p></article><article><Layers/><h3>Grounded in the archive.</h3><p>Follow the associated subject and its evidence.</p></article><article><Bookmark/><h3>Keep a shortlist.</h3><p>Save items on this device and find them in the shopping bag. No account required.</p></article></div>{active&&<dialog ref={dialog} className="xr-dialog" onCancel={()=>setActive(null)}><button className="xr-close" aria-label="Close listing" onClick={()=>setActive(null)}><X/></button><span className="xr-context">SAMPLE {active.type.toUpperCase()} · {active.area}</span><h2>{active.name}</h2><h3>{active.price}</h3><p>{active.text}</p><p>Illustrative role brief only. No employer, compensation, hiring availability or application process has been verified.</p><button className="xr-related" onClick={()=>save(active.id)}>{saved.includes(active.id)?'Remove from saved':'Save to this device'}<Bookmark size={16}/></button><button className="xr-related" onClick={()=>onNavigate('map',active.record)}>View location <ArrowUpRight size={16}/></button><button className="xr-related" onClick={()=>onNavigate('archive',active.record)}>Explore {records.find(r=>r.id===active.record)?.name||'archive record'} <ArrowUpRight size={16}/></button></dialog>}</section>}

export function ArchiveEntryBookmark({id}: {id: string}) {
  const [saved, setSaved] = useState(() => readJourneyList(archiveKey,'archive').includes(id));
  const [error, setError] = useState('');
  return <div className="xr-entry-save">
    <button type="button" className="secondary" data-walkthrough="archive-save" aria-pressed={saved} onClick={() => {
      const current = readJourneyList(archiveKey,'archive');
      const next = current.includes(id) ? current.filter(entry => entry !== id) : [...current, id];
      try {
        saveJourneyList(archiveKey, 'archive', next);
        setSaved(next.includes(id));
        setError('');
      } catch {
        setError('Couldn’t save this entry in this browser.');
      }
    }}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'}/> {saved ? 'Saved to Archive' : 'Save to Archive'}</button>
    {error && <small role="status">{error}</small>}
  </div>;
}
