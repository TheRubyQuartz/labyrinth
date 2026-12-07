import {useRef, useState, type FormEvent} from 'react';
import {ArrowUpRight, Bookmark, Building2, Compass, Link2, MapPin, Pencil, Plus, X} from 'lucide-react';
import type {CoverPosition, CoverStyle, JourneyIdentity, JourneyProfile} from './conservation-journey-data';
import type {getJourneySummary} from './journey-summary';
import {people, parseNetwork, safeMediaUrl} from './network-model';
import {networkKey,profileStorage,trackJourneyItems} from './journey-profile-storage';
import JourneyPortfolio from './journey-portfolio';
import './journey-profile.css';

type Summary = ReturnType<typeof getJourneySummary>;
export type EditProfile = (patch: Partial<JourneyProfile>) => boolean;
const emptyIdentity: JourneyIdentity = {headline:'',location:'',about:'',photo:''};
const dateFormat = new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric'});
type ProfileImage = 'photo'|'cover';

async function readPhoto(file:File,kind:ProfileImage) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>8_000_000) {
    throw new Error('Choose a JPEG, PNG, or WebP up to 8 MB.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d',{alpha:false});
    if (!context) throw new Error('This browser could not prepare the photo.');
    if (kind==='photo') {
      const size=Math.min(bitmap.width,bitmap.height);
      canvas.width=canvas.height=256;
      context.drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,256,256);
    } else {
      const scale=Math.min(1,1120/bitmap.width,720/bitmap.height);
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));
      canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    }
    const encoded=canvas.toDataURL('image/jpeg',kind==='photo'?.84:.79);
    if (encoded.length>(kind==='photo'?180000:440000)) throw new Error('Choose a smaller photo.');
    return encoded;
  } finally { bitmap.close(); }
}

export function ProfileIntro({profile,summary,onEdit}: {profile:JourneyProfile;summary:Summary;onEdit:EditProfile}) {
  const identity = profile.identity ?? emptyIdentity;
  const [images,setImages] = useState({photo:identity.photo,cover:identity.cover ?? ''});
  const [error,setError] = useState('');
  const [loading,setLoading] = useState({photo:false,cover:false});
  const [style,setStyle] = useState<CoverStyle>(identity.coverStyle ?? 'royal');
  const [position,setPosition] = useState<CoverPosition>(identity.coverPosition ?? 'center');
  const dialog = useRef<HTMLDialogElement>(null);
  const fileVersion = useRef({photo:0,cover:0});
  const editTrigger = useRef<HTMLButtonElement|null>(null);
  const initials = profile.name.split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toLocaleUpperCase();

  function startEdit(trigger:HTMLButtonElement,cover=false) {
    editTrigger.current=trigger;
    setImages({photo:identity.photo,cover:identity.cover ?? ''});
    setStyle(identity.coverStyle ?? 'royal');
    setPosition(identity.coverPosition ?? 'center');
    setError('');
    dialog.current?.querySelector('form')?.reset();
    dialog.current?.showModal();
    if (cover) dialog.current?.querySelector<HTMLInputElement>('input[name="cover-image"]')?.focus();
  }

  async function setImage(kind:ProfileImage,file?:File) {
    if (!file) return;
    const version=++fileVersion.current[kind];
    setError('');
    setLoading(current=>({...current,[kind]:true}));
    try {
      const updated=await readPhoto(file,kind);
      if (version===fileVersion.current[kind]) setImages(current=>({...current,[kind]:updated}));
    } catch (reason) {
      if (version===fileVersion.current[kind]) setError(reason instanceof Error ? reason.message : 'Choose another photo.');
    } finally {
      if (version===fileVersion.current[kind]) setLoading(current=>({...current,[kind]:false}));
    }
  }

  function removeImage(kind:ProfileImage) {
    fileVersion.current[kind]++;
    setLoading(current=>({...current,[kind]:false}));
    setImages(current=>({...current,[kind]:''}));
    const input=dialog.current?.querySelector<HTMLInputElement>(kind==='cover'?'input[name="cover-image"]':'input[name="profile-image"]');
    if (input) input.value='';
  }

  function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (field:string)=>String(form.get(field) ?? '').trim();
    const name=value('name');
    const handle=value('handle').replace(/^@/,'').toLowerCase();
    const website=value('website') ? safeMediaUrl(value('website')) : '';
    if (!name) { setError('Enter a display name.'); return; }
    if (!/^[a-z0-9._]{0,30}$/.test(handle)) { setError('Use letters, numbers, periods, or underscores in your handle.'); return; }
    if (value('website') && !website) { setError('Enter an HTTPS website URL.'); return; }
    if (onEdit({name,identity:{
      headline:value('headline'),location:value('location'),about:value('about'),photo:images.photo,handle,website,
      cover:images.cover,coverStyle:style,coverPosition:position,
    }})) {
      dialog.current?.close();
    } else setError('The profile could not be saved on this device.');
  }

  return <header className="jp-intro">
    <div className="jp-cover" data-style={identity.coverStyle ?? 'royal'} data-position={identity.coverPosition ?? 'center'}>
      {identity.cover && <img src={identity.cover} alt=""/>}
      <button type="button" className="jp-button jp-cover-edit" onClick={event=>startEdit(event.currentTarget,true)}><Pencil size={14}/> Edit cover</button>
    </div>
    <div className="jp-intro-body">
      <div className="jp-avatar">{identity.photo ? <img src={identity.photo} alt=""/> : initials}</div>
      <div className="jp-identity">
        <h1>{profile.name}</h1>
        {identity.handle && <p className="jp-handle">@{identity.handle}</p>}
        {identity.headline && <p className="jp-headline">{identity.headline}</p>}
        {identity.location && <p className="jp-location"><MapPin size={14}/> {identity.location}</p>}
        {identity.website && <a className="jp-website" href={identity.website} target="_blank" rel="noreferrer"><Link2 size={14}/> {new URL(identity.website).hostname}</a>}
      </div>
      <div className="jp-intro-actions">
        <button type="button" className="jp-button" onClick={event=>startEdit(event.currentTarget)}><Pencil size={15}/> Edit profile</button>
        <a className="jd-start" href="?view=projects&start=1"><Plus size={18}/> Start a New Journey</a>
        <a className="jp-button jp-guide" href="?view=onboarding"><Compass size={16}/> Onboarding guide</a>
      </div>
      {(identity.about || profile.contribution || profile.availability) && <section className="jp-intro-about" aria-labelledby="jp-about-title">
        <h2 id="jp-about-title">About</h2>
        {identity.about && <p className="jp-about">{identity.about}</p>}
        <div>
          {profile.contribution && <p><strong>Contribution</strong> {profile.contribution}</p>}
          {profile.availability && <p><strong>Availability</strong> {profile.availability}</p>}
        </div>
      </section>}
      <nav className="jp-profile-nav" aria-label="Profile sections">
        <a href="#my-project-journeys"><strong>{summary.projectsStarted.length}</strong> {summary.projectsStarted.length===1?'journey':'journeys'}</a>
        <a href="#profile-portfolio">Portfolio</a>
        <a href="#profile-skills"><strong>{summary.skills.length}</strong> {summary.skills.length===1?'skill':'skills'}</a>
        <a href="#profile-connections"><strong>{summary.followed.length+summary.orgs.length}</strong> {summary.followed.length+summary.orgs.length===1?'connection':'connections'}</a>
      </nav>
    </div>
    <dialog ref={dialog} className="jp-dialog" aria-labelledby="jp-edit-title" onClose={()=>{
      fileVersion.current.photo++;
      fileVersion.current.cover++;
      setLoading({photo:false,cover:false});
      editTrigger.current?.focus();
    }}>
      <form onSubmit={submit}>
        <header><h2 id="jp-edit-title">Edit profile</h2>
          <button type="button" className="jp-button" aria-label="Close profile editor" onClick={()=>dialog.current?.close()}><X size={19}/></button></header>
        <label>Display name<input name="name" defaultValue={profile.name} maxLength={80} required autoComplete="nickname"/></label>
        <label>Handle<input name="handle" defaultValue={identity.handle} maxLength={31} autoCapitalize="none" placeholder="username"/></label>
        <label>Headline<input name="headline" defaultValue={identity.headline} maxLength={120}/></label>
        <label>Location<input name="location" defaultValue={identity.location} maxLength={80}/></label>
        <label>Website<input name="website" type="url" defaultValue={identity.website} maxLength={2000} placeholder="https://"/></label>
        <label>About<textarea name="about" defaultValue={identity.about} maxLength={2000} rows={4}/></label>
        <label>Profile photo<input type="file" name="profile-image" accept="image/jpeg,image/png,image/webp" onChange={event=>void setImage('photo',event.currentTarget.files?.[0])}/></label>
        {images.photo && <div className="jp-photo-preview"><img src={images.photo} alt="Profile photo preview"/>
          <button className="jp-button" type="button" onClick={()=>removeImage('photo')}>Remove photo</button></div>}
        <fieldset className="jp-cover-fields">
          <legend>Cover</legend>
          <div className="jp-cover jp-cover-preview" data-style={style} data-position={position}>
            {images.cover && <img src={images.cover} alt="Cover preview"/>}
          </div>
          <label>Cover image<input type="file" name="cover-image" accept="image/jpeg,image/png,image/webp" onChange={event=>void setImage('cover',event.currentTarget.files?.[0])}/></label>
          {images.cover ? <><label>Image crop<select value={position} onChange={event=>setPosition(event.currentTarget.value as CoverPosition)}>
            <option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option>
          </select></label><button className="jp-button" type="button" onClick={()=>removeImage('cover')}>Remove cover image</button></>
            : <label>Cover style<select value={style} onChange={event=>setStyle(event.currentTarget.value as CoverStyle)}>
              <option value="royal">Royal purple</option><option value="forest">Forest</option><option value="water">Tidal blue</option><option value="bronze">Bronze</option>
            </select></label>}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <footer><button type="button" className="jp-button" onClick={()=>dialog.current?.close()}>Cancel</button>
          <button className="jd-start" disabled={loading.photo || loading.cover} type="submit">Save profile</button></footer>
      </form>
    </dialog>
  </header>;
}

export function ProfileRail({summary,onChange}: {summary:Summary;onChange:()=>void}) {
  const [status,setStatus]=useState('');
  const followedIds=new Set(summary.followed.map(person=>person.id));
  const profiles=[...summary.followed,...people.filter(person=>!followedIds.has(person.id))];
  function toggleFollow(id:string) {
    try {
      const state=parseNetwork(profileStorage.getItem(networkKey));
      const following=state.following.includes(id) ? state.following.filter(item=>item!==id) : [...state.following,id];
      profileStorage.setItem(networkKey,JSON.stringify({...state,following}));
      trackJourneyItems('following',state.following,following);
      setStatus('');
      onChange();
    } catch { setStatus('Could not update your following list on this device.'); }
  }
  return <aside className="jp-rail" aria-label="Profile sidebar">
    <section className="jp-card jp-recommendations" id="profile-connections" aria-labelledby="profile-connections-title">
      <h2 id="profile-connections-title">Connections &amp; Organizations</h2>
      <ul>{summary.orgs.map(org=><li key={'org:'+org.name}>
        <span className="jp-person-icon" aria-hidden="true"><Building2 size={20}/></span>
        <details><summary>{org.name}</summary><p>{org.description}</p><small>{org.place} · {org.kind}</small></details>
      </li>)}
      {profiles.map(person=>{
        const followed=followedIds.has(person.id);
        return <li key={'profile:'+person.id}>
          <span className="jp-person-icon" aria-hidden="true">{person.name.split(' ').slice(0,2).map(word=>word[0]).join('')}</span>
          <div><details><summary>{person.name}</summary><p>{person.bio}</p></details><p>{person.interests}</p>
            <button type="button" className="jp-button" aria-pressed={followed} onClick={()=>toggleFollow(person.id)}>
              {followed?'Following':<><Plus size={15}/> Follow</>}
            </button>
          </div>
        </li>;
      })}</ul>
      {status && <p role="status">{status}</p>}
    </section>
  </aside>;
}

export function ProfileFeatured({profile,summary,onEdit}: {profile:JourneyProfile;summary:Summary;onEdit:EditProfile}) {
  const [choice,setChoice] = useState('');
  const options = [
    ...summary.work.map(work=>({id:'work:'+work.id,title:work.title,label:'Portfolio',body:work.description,href:'#profile-portfolio'})),
    ...summary.entries.map(entry=>({id:'entry:'+entry.id,title:entry.name,label:'Archive entry',body:entry.entry?.desc,href:entry.href})),
    ...summary.posts.map(post=>({id:'post:'+post.id,title:post.text.slice(0,70) || post.alt || 'Media post',label:'Network post',body:post.text,href:summary.feedHref})),
    ...summary.projectsStarted.map(project=>({id:'project:'+project.id,title:project.name,label:'Journey',body:project.summary,href:'#journey-card-'+project.id})),
    ...summary.skills.map(skill=>({id:'skill:'+skill.id,title:skill.name,label:'Workshop skill',body:skill.application,href:skill.href})),
  ];
  const pinned = (profile.featured ?? []).flatMap(id=>{
    const option=options.find(item=>item.id===id);
    return option ? [option] : [];
  });
  const remaining=options.filter(option=>!pinned.some(item=>item.id===option.id));
  if (!pinned.length && !options.length) return null;

  return <section className="jp-portfolio-featured" id="profile-featured" aria-labelledby="jp-featured-title">
    <h3 id="jp-featured-title">Featured</h3>
    {!!pinned.length && <div className="jp-feature-grid">{pinned.map(item=><article key={item.id}>
      <small>{item.label}</small>
      <button className="jp-icon" type="button" aria-label={'Remove '+item.title+' from Featured'}
        onClick={()=>onEdit({featured:pinned.filter(candidate=>candidate.id!==item.id).map(candidate=>candidate.id)})}><X size={15}/></button>
      <h3>{item.title}</h3>
      <details><summary>Preview</summary><p>{item.body}</p><a href={item.href}>Open details <ArrowUpRight size={14}/></a></details>
    </article>)}</div>}
    {pinned.length<6 && remaining.length>0 && <form className="jp-feature-form" onSubmit={event=>{
      event.preventDefault();
      if (remaining.some(option=>option.id===choice) && onEdit({featured:[...pinned.map(item=>item.id),choice]})) setChoice('');
    }}>
      <label><Bookmark size={16}/><select aria-label="Choose work to feature" value={choice} onChange={event=>setChoice(event.target.value)}>
        <option value="">Choose work to feature</option>
        {remaining.map(item=><option key={item.id} value={item.id}>{item.label} · {item.title}</option>)}
      </select></label>
      <button className="jp-button" type="submit" disabled={!choice}><Plus size={16}/> Feature</button>
    </form>}
  </section>;
}

export function ProfileDetails({profile,summary,onEdit}: {profile:JourneyProfile;summary:Summary;onEdit:EditProfile}) {
  const {posts,skills} = summary;
  const activity = [...posts].sort((a,b)=>Date.parse(b.created)-Date.parse(a.created));
  return <div className="jp-profile-details">
    {!!activity.length && <section className="jp-card">
      <h2>Activity</h2>
      <div className="jp-activity">{activity.slice(0,4).map(post=><details key={post.id}>
        <summary><span>{post.text.slice(0,120) || post.alt || 'Media post'}</span><time dateTime={post.created}>
          {Number.isFinite(Date.parse(post.created)) ? dateFormat.format(new Date(post.created)) : ''}
        </time></summary>
        <p>{post.text}</p>
        {post.photos.map(url=><img key={url} src={url} alt={post.alt} loading="lazy"/>)}
        <a href={summary.feedHref}>Open Network post <ArrowUpRight size={14}/></a>
      </details>)}</div>
      {activity.length>4 && <a href={summary.feedHref}>All Network activity <ArrowUpRight size={14}/></a>}
    </section>}
    <JourneyPortfolio profile={profile} summary={summary} onEdit={onEdit}>
      <ProfileFeatured profile={profile} summary={summary} onEdit={onEdit}/>
    </JourneyPortfolio>
    <section className="jp-card" id="profile-skills">
      <h2>Skills</h2>
      {skills.length ? <ul className="jp-skills">{skills.map(skill=><li key={skill.id}><details>
        <summary>{skill.name}<small>{skill.done}/{skill.total} areas</small></summary>
        <progress value={skill.done} max={skill.total} aria-label={skill.name+' areas complete'}/>
        <p>{skill.application}</p><a href={skill.href}>Open skill tree <ArrowUpRight size={14}/></a>
      </details></li>)}</ul> : <p>No Workshop skills started.</p>}
    </section>
  </div>;
}
