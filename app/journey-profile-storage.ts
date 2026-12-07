import {projects,readJourney} from './conservation-journey-data';
import {readWalkthrough} from './journey-walkthrough-state';

export const archiveKey = 'labyrinth-home-saved';
export const skillsKey = 'labyrinth-workshop-area-progress-v1';
export const developingKey = 'labyrinth-workshop-started-v1';
export const trainingKey = 'labyrinth-training-v1';
export const networkKey = 'labyrinth-network-v1';
const activityKey = 'labyrinth-journey-activity-v1';
const pageProfileId = readJourney().active;

export function activeDeviceProfile() {
  const {active, profiles} = readJourney();
  return profiles.find(profile => profile.id === active);
}

function scopedKey(key: string, id: string) {
  return `profile:${id}:${key}`;
}

export const profileStorage = {
  getItem(key: string) {
    const {active, profiles} = readJourney();
    if (!active || active !== pageProfileId) return null;
    // The first device profile retains the browser's pre-profile work.
    return localStorage.getItem(scopedKey(key, active))
      ?? (active === profiles[0]?.id ? localStorage.getItem(key) : null);
  },
  setItem(key: string, value: string) {
    const profile = activeDeviceProfile();
    if (!profile || profile.id !== pageProfileId) throw new Error('Open a device profile to save work.');
    localStorage.setItem(scopedKey(key, profile.id), value);
  },
};

export function readProfileJson(key: string): unknown {
  try { return JSON.parse(profileStorage.getItem(key) ?? 'null'); }
  catch { return null; }
}

export function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

type ActivityKind = 'archive' | 'skills' | 'developing' | 'training' | 'posts' | 'following' | 'shared' | 'work' | 'organizations' | 'replies' | 'likes' | 'bookmarks';
export type JourneyActivity = Partial<Record<ActivityKind, string[]>>;

export function readJourneyActivity(): Record<string, JourneyActivity> {
  const value = readProfileJson(activityKey);
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return value as Record<string, JourneyActivity>;
}

function sessionKey(profile:string) {return 'labyrinth-active-journey:'+profile;}

export function selectJourneySession(id:string) {
  const profile=activeDeviceProfile();
  if (!profile?.interests.includes(id)) return;
  try {sessionStorage.setItem(sessionKey(profile.id),id);}
  catch { /* Explicit journey links still carry the selected project. */ }
}

export function activeJourneyId() {
  const profile=activeDeviceProfile();
  if (!profile) return undefined;
  const params=new URLSearchParams(location.search);
  const explicit=params.get('journey') ?? (params.get('view')==='progress'?params.get('project'):null);
  let session:string|null=null;
  try {session=sessionStorage.getItem(sessionKey(profile.id));} catch {}
  const id=[readWalkthrough(profile.id)?.project,explicit,session].find(item=>item && profile.interests.includes(item));
  return id ?? undefined;
}

export function activeJourneyProject() {
  const id=activeJourneyId();
  return projects.find(project=>project.id===id);
}

export function journeyStorageKey(key:string,projectId=activeJourneyId()) {
  return projectId?key+':journey:'+projectId:key;
}

export function trackJourneyItems(kind: ActivityKind, previous: string[], next: string[], projectId?: string) {
  const removed = previous.filter(id => !next.includes(id));
  const added = next.filter(id => !previous.includes(id));
  const profile = activeDeviceProfile();
  const explicitProject = projectId ?? activeJourneyId();
  const project = explicitProject && profile?.interests.includes(explicitProject) ? explicitProject : null;
  if (!removed.length && (!project || !added.length)) return;

  const activity = readJourneyActivity();
  for (const [id, record] of Object.entries(activity)) {
    if (removed.length && record?.[kind]) activity[id] = {...record, [kind]: stringList(record[kind]).filter(item => !removed.includes(item))};
  }
  if (project) {
    activity[project] = {
      ...activity[project],
      [kind]: [...new Set([...stringList(activity[project]?.[kind]), ...added])],
    };
  }
  try { profileStorage.setItem(activityKey, JSON.stringify(activity)); }
  catch { /* The original activity remains saved. */ }
}

export function readJourneyList(key:string,kind:ActivityKind,projectId=activeJourneyId()) {
  return projectId?stringList(readJourneyActivity()[projectId]?.[kind]):stringList(readProfileJson(key));
}

export function mergeJourneyItems(kind:ActivityKind,global:string[],next:string[],projectId=activeJourneyId()) {
  if (!projectId) return next;
  const activity=readJourneyActivity();
  const previous=stringList(activity[projectId]?.[kind]);
  const heldElsewhere=new Set(Object.entries(activity).filter(([id])=>id!==projectId)
    .flatMap(([,record])=>stringList(record[kind])));
  const remove=new Set(previous.filter(id=>!next.includes(id)&&!heldElsewhere.has(id)));
  return [...new Set([...global.filter(id=>!remove.has(id)),...next])];
}

export function saveJourneyList(key:string,kind:ActivityKind,next:string[],projectId=activeJourneyId()) {
  if (!projectId) return saveProfileList(key,kind,next);
  const activity=readJourneyActivity();
  const global=stringList(readProfileJson(key));
  profileStorage.setItem(key,JSON.stringify(mergeJourneyItems(kind,global,next,projectId)));
  activity[projectId]={...activity[projectId],[kind]:next};
  profileStorage.setItem(activityKey,JSON.stringify(activity));
}

export function saveJourneySelections(next:JourneyActivity,projectId=activeJourneyId()) {
  if (!projectId) return;
  const activity=readJourneyActivity();
  const current=activity[projectId] ?? {};
  if (Object.entries(next).every(([kind,values])=>JSON.stringify(current[kind as ActivityKind] ?? [])===JSON.stringify(values))) return;
  activity[projectId]={...current,...next};
  profileStorage.setItem(activityKey,JSON.stringify(activity));
}

export function saveProfileList(key: string, kind: ActivityKind, next: string[], projectId?: string) {
  const previous = stringList(readProfileJson(key));
  profileStorage.setItem(key, JSON.stringify(next));
  trackJourneyItems(kind, previous, next, projectId);
}

export function recordSkillStarted(id: string) {
  const previous = stringList(readProfileJson(developingKey));
  const next = [...new Set([...previous, id])];
  try {
    profileStorage.setItem(developingKey, JSON.stringify(next));
    trackJourneyItems('developing', [], [id]);
  } catch { /* The tree can still be opened. */ }
}
