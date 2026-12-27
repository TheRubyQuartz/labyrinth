import {useEffect,useRef,useState,type ReactNode} from 'react';
import {SiteHeader} from './primary-navigation';
import {sections,basename,parent,title,isMarkdown,isContentPath,completeFolders,mergeVault,resolveVaultLink,filterVault,readVault,saveVault,readDirectory,readFolderFiles,type VaultItem} from './personal-vault-model';
import './personal-vault.css';

const featureLinks=[['Interactive world','?view=home'],['Projects','?view=projects'],['Exploration & archive','?view=archive'],['Training & simulations','?view=workshop'],['Social network','?view=social'],['My journey','?view=progress']] as const;
const linkedFeatures:Record<string,typeof featureLinks[number][]> = {
 '02 - Guidelines':[featureLinks[3]],'05 - Journals':[featureLinks[2]],'06 - Networks':[featureLinks[4]],
 '07 - Workshops':[featureLinks[1],featureLinks[3]],'08 - Archives':[featureLinks[2]],
};
function LocalMedia({item,download=false}:{item:VaultItem;download?:boolean}){
 const [url,setUrl]=useState('');
 useEffect(()=>{if(!item.blob)return;const next=URL.createObjectURL(item.blob);setUrl(next);return()=>URL.revokeObjectURL(next);},[item.blob]);
 if(!url)return null;
 if(!download&&/\.(png|jpe?g|gif|webp|bmp)$/i.test(item.path))return <img className="pv-image" src={url} alt={basename(item.path)}/>;
 if(!download&&/\.pdf$/i.test(item.path))return <object className="pv-pdf" data={url} type="application/pdf"><a href={url} download={basename(item.path)}>Download PDF</a></object>;
 if(!download&&/\.(mp4|mov|webm)$/i.test(item.path))return <video className="pv-image" src={url} controls preload="metadata"/>;
 if(!download&&/\.(mp3|wav|m4a|ogg)$/i.test(item.path))return <audio src={url} controls preload="metadata"/>;
 return <a className="pv-button" href={url} download={basename(item.path)}>Download {basename(item.path)}</a>;
}
function Note({item,items,open}:{item:VaultItem;items:VaultItem[];open:(path:string)=>void}){
 const inline=(line:string):ReactNode[]=>{
   const pattern=/(!?\[\[[^\]]+\]\]|!?\[[^\]]*\]\([^)]*\)|\x60[^\x60]+\x60|\*\*[^*]+\*\*|\*[^*]+\*)/g;
   return line.split(pattern).map((part,i)=>{
    if(/^!?\[\[/.test(part)){
     const embedded=part.startsWith('!'),inside=part.replace(/^!?\[\[/,'').slice(0,-2);
     const path=resolveVaultLink(items,item.path,inside),label=inside.split('|')[1]||inside.split('#')[0];
     const linked=items.find(x=>x.path===path);
     if(embedded&&linked&&linked.blob&&!isMarkdown(linked.path))return <LocalMedia item={linked} key={i}/>;
     return path?<button type="button" className="pv-wikilink" key={i} onClick={()=>open(path)}>{label}</button>:<span className="pv-unresolved" key={i}>{label}</span>;
    }
    const md=part.match(/^(!?)\[([^\]]*)\]\(([^)]*)\)$/);
    if(md){const path=resolveVaultLink(items,item.path,md[3]);const linked=items.find(x=>x.path===path);
     if(md[1]&&linked?.blob&&!isMarkdown(linked.path))return <LocalMedia key={i} item={linked}/>;
     if(path)return <button type="button" className="pv-wikilink" key={i} onClick={()=>open(path)}>{md[2]}</button>;
     if(/^https?:\/\//i.test(md[3]))return <a key={i} href={md[3]} target="_blank" rel="noreferrer">{md[2]||md[3]}</a>;
     return <span key={i}>{part}</span>;
    }
    if(part.startsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('*'))return <em key={i}>{part.slice(1,-1)}</em>;
    if(part.startsWith('\x60'))return <code key={i}>{part.slice(1,-1)}</code>;
    return part;
   });
 };
 let fenced=false;
 return <div className="pv-prose">{(item.text??'').split('\n').map((line,i)=>{
   if(line.startsWith('~~~')||line.startsWith('\x60\x60\x60')){fenced=!fenced;return null;}
   if(fenced)return <pre key={i}>{line}</pre>;
   const heading=line.match(/^(#{1,6})\s+(.*)$/);
   if(heading){const n=heading[1].length;return n<=2?<h2 key={i}>{inline(heading[2])}</h2>:<h3 key={i}>{inline(heading[2])}</h3>;}
   if(/^\s*[-*+]\s/.test(line))return <div className="pv-listline" key={i}>• {inline(line.replace(/^\s*[-*+]\s/,''))}</div>;
   if(/^\s*>/.test(line))return <blockquote key={i}>{inline(line.replace(/^\s*>\s?/,''))}</blockquote>;
   if(!line.trim())return <div className="pv-linegap" key={i}/>;
   return <div className="pv-textline" key={i}>{inline(line)}</div>;
 })}</div>;
}

export default function PersonalVault({profileId}:{profileId:string}){
 const [items,setItems]=useState<VaultItem[]>(()=>completeFolders([])),[selected,setSelected]=useState(''),[expanded,setExpanded]=useState<Set<string>>(new Set()),[query,setQuery]=useState(''),[imported,setImported]=useState(0),[busy,setBusy]=useState(true),[status,setStatus]=useState(''),[raw,setRaw]=useState(false);
 const [folderOpen,setFolderOpen]=useState(false),[folderPaths,setFolderPaths]=useState('');
 const input=useRef<HTMLInputElement>(null);
 useEffect(()=>{let active=true;setBusy(true);readVault(profileId).then(state=>{if(active&&state){setItems(completeFolders(state.items));setImported(state.imported);try{const key='labyrinth-source-open:'+profileId;const source=sessionStorage.getItem(key);if(source&&state.items.some(item=>item.path===source)){sessionStorage.removeItem(key);open(source);}}catch{}}}).catch(()=>{if(active)setStatus('Unable to open the saved vault on this device.');}).finally(()=>{if(active)setBusy(false);});return()=>{active=false;};},[profileId]);
 const fileCount=items.filter(x=>x.kind==='file').length;
 const folderCount=items.filter(x=>x.kind==='folder').length;
 const current=items.find(item=>item.path===selected);
 const section=selected.split('/')[0];
 const children=items.filter(item=>parent(item.path)===selected);
 const results=filterVault(items,query);
 function open(path:string){
  setSelected(path);setRaw(false);setQuery('');
  setExpanded(prev=>{const next=new Set(prev);let p=path;while(p){next.add(p);p=parent(p);}return next;});
 }
 function toggle(path:string){setExpanded(prev=>{const next=new Set(prev);if(next.has(path))next.delete(path);else next.add(path);return next;});}
 async function importItems(incoming:VaultItem[]){
  if(!incoming.some(x=>x.kind==='file'))throw new Error('No content files found. Choose the Labyrinth vault folder.');
  const next=mergeVault(items,incoming);const time=Date.now();
  await saveVault({profile:profileId,items:next,imported:time});
  setItems(next);setImported(time);setStatus('Imported '+incoming.filter(x=>x.kind==='file').length+' files. Existing content preserved.');
  try{await navigator.storage?.persist?.();}catch{}
 }
 async function addFolders(){
  const paths=[...new Set(folderPaths.split('\n').map(p=>p.trim().replace(/\/$/,'')).filter(Boolean))];
  if(!paths.length || paths.some(p=>!isContentPath(p) || p.includes('\\') || items.some(i=>i.kind==='file'&&(p===i.path||p.startsWith(i.path+'/'))))){
   setStatus('Enter valid vault-relative folder paths, one per line.');return;
  }
  setBusy(true);setStatus('');
  try{const next=mergeVault(items,paths.map(path=>({path,kind:'folder'})));await saveVault({profile:profileId,items:next,imported});setItems(next);setFolderPaths('');setFolderOpen(false);setStatus('Folder hierarchy updated. No files changed.');}
  catch(error){setStatus((error as Error).message);}
  finally{setBusy(false);}
 }
 async function pick(){
  setStatus('');
  const picker=(window as unknown as {showDirectoryPicker?:()=>Promise<Parameters<typeof readDirectory>[0]>}).showDirectoryPicker;
  if(!picker){input.current?.click();return;}
  try{const folder=await picker.call(window);setBusy(true);await importItems(await readDirectory(folder));}
  catch(error){if((error as Error).name!=='AbortError')setStatus((error as Error).message||'Import failed. Try the folder upload option.');}
  finally{setBusy(false);}
 }
 function tree(folder:string,depth=0):ReactNode{
  return items.filter(x=>parent(x.path)===folder).map(item=><div key={item.path}>
    <div className={'pv-tree-row'+(selected===item.path?' pv-tree-selected':'')} style={{paddingInlineStart:8+depth*12}}>
      {item.kind==='folder'?<button className="pv-toggle" type="button" onClick={()=>toggle(item.path)} aria-label={(expanded.has(item.path)?'Collapse ':'Expand ')+basename(item.path)}>{expanded.has(item.path)?'−':'+'}</button>:<span className="pv-filemarker">·</span>}
      <button type="button" className="pv-tree-name" onClick={()=>open(item.path)} title={item.path}>{item.kind==='folder'?basename(item.path):title(item.path)}</button>
    </div>
    {item.kind==='folder'&&expanded.has(item.path)&&tree(item.path,depth+1)}
  </div>);
 }
 return <><SiteHeader active="personal"/><main className="pv-shell">
  <header className="pv-heading"><div><p className="pv-eyebrow">Your personal workspace</p><h1>Labyrinth</h1><p>{fileCount} files · {folderCount} folders{imported?' · Imported '+new Date(imported).toLocaleDateString():''}</p></div>
   <div className="pv-import"><button type="button" className="pv-primary" onClick={pick} disabled={busy}>{busy?'Working…':'Import Obsidian vault'}</button><button type="button" className="pv-secondary" disabled={busy} onClick={()=>input.current?.click()}>Folder upload</button><button type="button" className="pv-secondary" disabled={busy} onClick={()=>setFolderOpen(v=>!v)}>Add folders</button>
    <input ref={input} aria-label="Choose Obsidian vault folder" type="file" multiple hidden {...{webkitdirectory:''}} onChange={async event=>{const files=Array.from(event.currentTarget.files??[]);event.currentTarget.value='';if(!files.length)return;setBusy(true);setStatus('');try{await importItems(await readFolderFiles(files));}catch(error){setStatus((error as Error).message);}finally{setBusy(false);}}}/></div>
  </header>
  <p className="pv-privacy">Vault imports stay in this browser's device profile; they are not uploaded to GitHub or synced to a server. Original Obsidian files are never changed.</p>
  {folderOpen&&<form className="pv-folder-form" onSubmit={event=>{event.preventDefault();void addFolders();}}><label htmlFor="pv-folder-paths">Folder paths (one vault-relative path per line)</label><textarea id="pv-folder-paths" value={folderPaths} rows={5} onChange={event=>setFolderPaths(event.target.value)} placeholder="05 - Journals/Exploration/New folder"/><button type="submit" className="pv-primary" disabled={busy}>Save folders</button></form>}
  {status&&<p className="pv-status" role="status">{status}</p>}
  <div className="pv-layout"><aside className="pv-sidebar" aria-label="Vault folder hierarchy">
    <input className="pv-search" type="search" placeholder="Search titles and note contents" value={query} onChange={e=>setQuery(e.target.value)} aria-label="Search vault"/>
    <button className="pv-home" type="button" onClick={()=>open('')}>All sections</button>
    <div className="pv-tree">{tree('')}</div>
    <div className="pv-existing"><h3>Existing Labyrinth</h3>{featureLinks.map(([label,href])=><a key={href} href={href}>{label} ↗</a>)}</div>
  </aside>
  <article className="pv-reader">
   {query.trim()?<><h2>Search results</h2><p>{results.length} matching files</p>{results.map(item=><button type="button" className="pv-result" key={item.path} onClick={()=>open(item.path)}><strong>{title(item.path)}</strong><small>{item.path}</small></button>)}</>:
   !selected?<><h2>Your eight sections</h2><div className="pv-section-grid">{sections.map(([path,label])=><button key={path} type="button" className="pv-section" onClick={()=>open(path)}><span>{path.slice(0,2)}</span><h3>{label}</h3><small>{items.filter(x=>x.kind==='file'&&x.path.startsWith(path+'/')).length} files</small></button>)}</div>
     {!fileCount&&<div className="pv-empty"><h3>Connect your existing vault</h3><p>Choose the currently open Labyrinth folder in iCloud Drive. Every nested folder and content file will be copied into the private device workspace. Obsidian configuration and trash are excluded.</p></div>}
     {children.filter(x=>!sections.some(([p])=>p===x.path)).map(item=><button key={item.path} className="pv-result" type="button" onClick={()=>open(item.path)}>{basename(item.path)}</button>)}</>:
   <><nav className="pv-breadcrumb" aria-label="Folder path"><button onClick={()=>open('')}>Labyrinth</button>{selected.split('/').map((part,i,parts)=><span key={i}> / <button onClick={()=>open(parts.slice(0,i+1).join('/'))}>{part}</button></span>)}</nav>
     <div className="pv-reader-title"><h2>{current?.kind==='file'?title(selected):basename(selected)}</h2>{current?.kind==='file'&&isMarkdown(selected)&&<button className="pv-secondary" onClick={()=>setRaw(!raw)}>{raw?'Reading view':'Source view'}</button>}</div>
     {linkedFeatures[section]&&<div className="pv-featurelinks">{linkedFeatures[section].map(([label,href])=><a key={href} href={href}>{label} ↗</a>)}</div>}
     {current?.kind==='folder'?<><p>{children.filter(i=>i.kind==='folder').length} folders · {children.filter(i=>i.kind==='file').length} files</p>{[...children].sort((a,b)=>a.kind===b.kind?a.path.localeCompare(b.path):a.kind==='folder'?-1:1).map(item=><button key={item.path} type="button" className="pv-result" onClick={()=>open(item.path)}><strong>{basename(item.path)}</strong><small>{item.kind==='folder'?'Folder':'File'}</small></button>)}</>:
      current&&<>{isMarkdown(current.path)?raw?<pre className="pv-raw">{current.text}</pre>:<Note item={current} items={items} open={open}/>:<LocalMedia item={current}/>}
       {current.blob&&<div className="pv-download"><LocalMedia item={current} download/></div>}
       {isMarkdown(current.path)&&<section className="pv-backlinks"><h3>Backlinks</h3>{items.filter(x=>x.path!==current.path&&x.text&&[...x.text.matchAll(/\[\[([^\]]+)\]\]/g)].some(match=>resolveVaultLink(items,x.path,match[1])===current.path)).map(x=><button key={x.path} className="pv-result" onClick={()=>open(x.path)}>{title(x.path)}<small>{x.path}</small></button>)}</section>}</>}
   </>}
  </article></div>
 </main></>;
}
