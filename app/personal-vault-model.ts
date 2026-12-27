export const sections = [
  ['01 - Theology','Theology'], ['02 - Guidelines','Guidelines'],
  ['03 - Relationships','Relationships'], ['04 - Examples','Examples'],
  ['05 - Journals','Journals'], ['06 - Networks','Networks'],
  ['07 - Workshops','Workshops'], ['08 - Archives','Archives'],
] as const;

export type VaultItem = {path:string; kind:'folder'|'file'; blob?:Blob; text?:string; updated?:number};
export type VaultState = {profile:string; items:VaultItem[]; imported:number};
export const isContentPath=(path:string)=>path.split('/').every(p=>p && p!=='.' && p!=='..' && !p.startsWith('.'));
export const basename=(path:string)=>path.split('/').at(-1)??path;
export const parent=(path:string)=>path.split('/').slice(0,-1).join('/');
export const isMarkdown=(path:string)=>/\.md$/i.test(path);
export const title=(path:string)=>basename(path).replace(/\.md$/i,'');
export function completeFolders(items:VaultItem[]) {
  const map=new Map(items.filter(item=>isContentPath(item.path)).map(item=>[item.path,item]));
  for(const item of [...map.values()]) {
    let folder=parent(item.path);
    while(folder){if(!map.has(folder))map.set(folder,{path:folder,kind:'folder'});folder=parent(folder);}
  }
  for(const [path] of sections)if(!map.has(path))map.set(path,{path,kind:'folder'});
  return [...map.values()].sort((a,b)=>a.path.localeCompare(b.path,undefined,{numeric:true}));
}
export function mergeVault(previous:VaultItem[],incoming:VaultItem[]) {
  return completeFolders([...previous,...incoming]);
}
export function resolveVaultLink(items:VaultItem[],from:string,target:string) {
  const raw=target.split('|')[0].split('#')[0].trim().replace(/^\.\//,'');
  if(!raw)return from;
  let decoded=raw;try{decoded=decodeURIComponent(raw);}catch{}
  const lower=decoded.toLowerCase(), relative=[parent(from),decoded].filter(Boolean).join('/');
  const variants=[relative,relative+'.md',decoded,decoded+'.md'].map(p=>p.toLowerCase());
  const found=items.find(i=>i.kind==='file'&&variants.includes(i.path.toLowerCase()));
  if(found)return found.path;
  const matches=items.filter(i=>i.kind==='file'&&[basename(i.path).toLowerCase(),title(i.path).toLowerCase()].includes(lower));
  return matches.length===1?matches[0].path:undefined;
}
export function filterVault(items:VaultItem[],query:string) {
  const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!terms.length)return [];
  return items.filter(i=>i.kind==='file'&&terms.every(q=>(i.path+'\n'+(i.text??'')).toLowerCase().includes(q)));
}
export async function fileItem(path:string,file:File):Promise<VaultItem>{
  return {path,kind:'file',blob:file,text:isMarkdown(path)?await file.text():undefined,updated:file.lastModified};
}
function database():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('labyrinth-personal-vault-v1',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('vaults',{keyPath:'profile'});
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
export async function readVault(profile:string):Promise<VaultState|undefined>{
  const db=await database();
  try{return await new Promise((resolve,reject)=>{
    const request=db.transaction('vaults').objectStore('vaults').get(profile);
    request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
  });}finally{db.close();}
}
export async function saveVault(state:VaultState){
  const db=await database();
  try{await new Promise<void>((resolve,reject)=>{
    const transaction=db.transaction('vaults','readwrite');
    transaction.objectStore('vaults').put(state);
    transaction.oncomplete=()=>resolve();transaction.onerror=()=>reject(transaction.error);
    transaction.onabort=()=>reject(transaction.error);
  });}finally{db.close();}
}
type DirectoryHandle={kind:'directory';name:string;values:()=>AsyncIterable<DirectoryHandle|FileHandle>};
type FileHandle={kind:'file';name:string;getFile:()=>Promise<File>};
export async function readDirectory(handle:DirectoryHandle,prefix=''):Promise<VaultItem[]>{
  const items:VaultItem[]=[];
  for await(const entry of handle.values()){
    const path=prefix?prefix+'/'+entry.name:entry.name;
    if(!isContentPath(path))continue;
    if(entry.kind==='directory'){
      items.push({path,kind:'folder'});
      items.push(...await readDirectory(entry,path));
    }else items.push(await fileItem(path,await entry.getFile()));
  }
  return items;
}
export async function readFolderFiles(files:File[]){
  const items=await Promise.all(files.map(file=>{
    const path=(file.webkitRelativePath||file.name).split('/');
    return fileItem(path.length>1?path.slice(1).join('/'):path[0],file);
  }));
  return items.filter(item=>isContentPath(item.path));
}
