import {useRef, useState, type FormEvent, type ReactNode} from 'react';
import {Briefcase, ChevronLeft, ChevronRight, Image, Play, Plus, X} from 'lucide-react';
import type {JourneyProfile, PortfolioMedia} from './conservation-journey-data';
import type {getJourneySummary} from './journey-summary';
import {safeMediaUrl} from './network-model';
import type {EditProfile} from './journey-profile';

type Summary = ReturnType<typeof getJourneySummary>;
type MediaTile = PortfolioMedia & {poster?:string;added?:boolean};

export default function JourneyPortfolio({profile,summary,onEdit,children}: {
  profile:JourneyProfile;summary:Summary;onEdit:EditProfile;children?:ReactNode;
}) {
  const saved:MediaTile[] = (profile.portfolioMedia ?? []).map(item=>({...item,added:true}));
  const posted = summary.posts.flatMap<MediaTile>(post=>{
    const caption=(post.alt || post.text).slice(0,180);
    return [
      ...post.photos.map((url,index)=>({id:'post:'+post.id+':'+index,kind:'photo' as const,url,caption})),
      ...(post.video ? [{id:'reel:'+post.id,kind:'reel' as const,url:post.video,caption,poster:post.photos[0]}] : []),
    ];
  });
  const media=[...new Map([...posted,...saved].map(item=>[item.kind+'|'+item.url,item])).values()];
  const photos=media.filter(item=>item.kind==='photo');
  const reels=media.filter(item=>item.kind==='reel');
  const practice=summary.projectsStarted.flatMap(project=>{
    const record=profile.records[project.id];
    return [
      ...(record?.practice?.trim() ? [{id:project.id+'-practice',title:project.name,kind:'Workshop practice',body:record.practice}] : []),
      ...(record?.plan?.trim() ? [{id:project.id+'-brief',title:project.name,kind:'Project brief',body:record.plan}] : []),
    ];
  });
  const work = [
    ...summary.work.map(item=>({id:'work:'+item.id,title:item.title,kind:item.stage+(item.focus ? ' · '+item.focus : ''),body:item.description,needs:item.needs})),
    ...practice.map(item=>({...item,needs:''})),
  ];
  const [adding,setAdding]=useState<PortfolioMedia['kind']>();
  const [inputError,setInputError]=useState('');
  const [active,setActive]=useState<MediaTile>();
  const [expandedPhotos,setExpandedPhotos]=useState(false);
  const [videoError,setVideoError]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  const returnFocus=useRef<HTMLButtonElement|null>(null);
  const collection=active?.kind==='reel'?reels:photos;
  const index=collection.findIndex(item=>item.id===active?.id);

  function open(item:MediaTile,button:HTMLButtonElement) {
    setActive(item);
    setVideoError(false);
    returnFocus.current=button;
    dialog.current?.showModal();
  }

  function move(offset:number) {
    const item=collection[index+offset];
    if (!item) return;
    setVideoError(false);
    setActive(item);
  }

  function addMedia(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!adding) return;
    const fields=new FormData(event.currentTarget);
    const raw=String(fields.get('url') ?? '').trim();
    const url=safeMediaUrl(raw);
    const caption=String(fields.get('caption') ?? '').trim();
    if (!url || url.length>2000) { setInputError('Enter a direct HTTPS media URL.'); return; }
    if (media.some(item=>item.kind===adding && item.url===url)) { setInputError('This media is already in Portfolio.'); return; }
    if (saved.length>=100) { setInputError('Portfolio can hold up to 100 added media items.'); return; }
    const item={id:crypto.randomUUID(),kind:adding,url,caption};
    if (onEdit({portfolioMedia:[...(profile.portfolioMedia ?? []),item]})) {
      setAdding(undefined);
      setInputError('');
    } else setInputError('The media could not be saved on this device.');
  }

  return <section className="jp-card jp-portfolio" id="profile-portfolio" aria-labelledby="profile-portfolio-title">
    <header><h2 id="profile-portfolio-title">Portfolio</h2>
      <button type="button" className="jp-button" aria-expanded={adding!==undefined} aria-controls="portfolio-media-editor" onClick={()=>{
        setAdding(adding ? undefined : 'photo');
        setInputError('');
      }}><Plus size={16}/> Add media</button></header>
    {adding && <form id="portfolio-media-editor" className="jp-media-form" onSubmit={addMedia}>
      <label>Media type<select value={adding} onChange={event=>setAdding(event.currentTarget.value as PortfolioMedia['kind'])}>
        <option value="photo">Photo</option><option value="reel">Demo reel</option>
      </select></label>
      <label>{adding==='photo'?'Direct photo URL':'Direct video URL'}
        <input type="url" name="url" required maxLength={2000} placeholder={adding==='photo'?'https://…/photo.jpg':'https://…/demo.mp4'}/>
      </label>
      <label>Caption<input type="text" name="caption" maxLength={180}/></label>
      {inputError && <p role="alert">{inputError}</p>}
      <button type="submit" className="jp-button">Save to Portfolio</button>
    </form>}
    {children}
    <div className="jp-portfolio-work">
      <h3>Saved work</h3>
      {work.length ? <ul>{work.map(item=><li key={item.id}><details>
        <summary><Briefcase size={17}/><span><strong>{item.title}</strong><small>{item.kind}</small></span></summary>
        {item.body && <p>{item.body}</p>}
        {item.needs && <p><strong>Needs</strong> {item.needs}</p>}
      </details></li>)}</ul> : <p>No saved work yet.</p>}
    </div>
    <div className="jp-portfolio-media">
      <h3>Photos</h3>
      {photos.length ? <div className="jp-photo-grid">
        {photos.slice(0,expandedPhotos ? undefined : 9).map(item=><button type="button" key={item.id} className="jp-photo-tile"
          aria-label={'View photo'+(item.caption?': '+item.caption:'')} onClick={event=>open(item,event.currentTarget)}>
          <img src={item.url} alt={item.caption} loading="lazy" decoding="async"/>
        </button>)}
      </div> : <button type="button" className="jp-media-empty" onClick={()=>{setAdding('photo');setInputError('');}}>
        <Image size={20}/> Add a photo
      </button>}
      {photos.length>9 && <button className="jp-button jp-more-photos" type="button" aria-expanded={expandedPhotos} onClick={()=>setExpandedPhotos(open=>!open)}>
        {expandedPhotos?'Show fewer photos':'Show all '+photos.length+' photos'}
      </button>}
      <h3>Demo reels</h3>
      {reels.length ? <ul className="jp-reel-strip" aria-label="Demo reels">{reels.map(item=><li key={item.id}>
        <button type="button" className="jp-reel-tile" aria-label={'Play demo'+(item.caption?': '+item.caption:'')} onClick={event=>open(item,event.currentTarget)}>
          {item.poster && <img src={item.poster} alt="" loading="lazy"/>}
          <span className="jp-reel-play"><Play size={19} fill="currentColor"/></span>
          <span className="jp-reel-caption">{item.caption || 'Demo reel'}</span>
        </button>
      </li>)}</ul> : <button type="button" className="jp-media-empty" onClick={()=>{setAdding('reel');setInputError('');}}>
        <Play size={20}/> Add a demo reel
      </button>}
    </div>
    <dialog className="jp-dialog jp-media-dialog" ref={dialog} aria-labelledby="jp-media-title" data-kind={active?.kind}
      onClose={()=>{setActive(undefined);returnFocus.current?.focus();}}
      onKeyDown={event=>{
        if ((event.target as HTMLElement).tagName==='VIDEO') return;
        if (event.key==='ArrowLeft') move(-1);
        if (event.key==='ArrowRight') move(1);
      }}>
      <header><h2 id="jp-media-title">{active?.kind==='reel'?'Demo reel':'Photo'}</h2>
        <button type="button" className="jp-icon" aria-label="Close media viewer" onClick={()=>dialog.current?.close()}><X size={19}/></button>
      </header>
      {active && <>
        {active.kind==='reel' ? <video key={active.id} src={active.url} poster={active.poster} controls playsInline preload="metadata"
          aria-label={active.caption || 'Portfolio demo'} onError={()=>setVideoError(true)}/>
          : <img src={active.url} alt={active.caption}/>}
        {videoError && <p role="status">This video could not play. Check that the URL points directly to a video file.</p>}
        {active.caption && <p>{active.caption}</p>}
        <footer>
          <button type="button" className="jp-icon" aria-label="Previous media" disabled={index<=0} onClick={()=>move(-1)}><ChevronLeft size={18}/></button>
          <small>{index+1} / {collection.length}</small>
          <button type="button" className="jp-icon" aria-label="Next media" disabled={index>=collection.length-1} onClick={()=>move(1)}><ChevronRight size={18}/></button>
          {active.added && <button type="button" className="jp-button jp-remove-media" onClick={()=>{
            if (onEdit({portfolioMedia:(profile.portfolioMedia ?? []).filter(item=>item.id!==active.id)})) dialog.current?.close();
          }}>Remove</button>}
        </footer>
      </>}
    </dialog>
  </section>;
}
