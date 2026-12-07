import projectCatalog from '../public/reference/igloo-complete/labyrinth-projects.json';

export type Project = {
  id: string; name: string; place: string; theme: string; summary: string;
  organization: string; source: string; lat: number; lon: number;
  learn: string; question: string; practice: string; deliverable: string; action: string; entry?: string;
  archiveEntries?: {id: string; title: string; reason: string}[];
};

export const projects: Project[] = projectCatalog;

export function projectFromSearch(search: string) {
  const id = new URLSearchParams(search).get('journey');
  return projects.find(project => project.id === id);
}

export function projectReadingHref(id: string) {
  return `?view=projects&project=${id}#project-reading`;
}

export const projectWorkshopSkill = 'graphics';

export function projectWorkshopHref(id: string) {
  return `?view=workshop&lesson=${projectWorkshopSkill}&journey=${id}`;
}

export function projectNetworkHref(id: string) {
  return `?view=social&tab=collaborate&journey=${encodeURIComponent(id)}#network-feed`;
}
export type ProjectRecord = Partial<Record<'learned'|'practice'|'practiceDone'|'plan'|'briefSaved'|'date'|'contacted'|'reflection', string>>;
export type CoverStyle = 'royal'|'forest'|'water'|'bronze';
export type CoverPosition = 'top'|'center'|'bottom';
export type JourneyIdentity = {
  headline:string;location:string;about:string;photo:string;
  handle?:string;website?:string;cover?:string;coverStyle?:CoverStyle;coverPosition?:CoverPosition;
};
export type PortfolioMedia = {id:string;kind:'photo'|'reel';url:string;caption:string};
export type JourneyProfile = {
  id:string;name:string;interests:string[];active:string;availability:string;contribution:string;created:string;
  records:Record<string,ProjectRecord>;identity?:JourneyIdentity;featured?:string[];portfolioMedia?:PortfolioMedia[];
};
export type JourneyStore = {version:1;active:string;profiles:JourneyProfile[]};
export const journeyKey='labyrinth-conservation-journey-v1';
export const emptyJourney:JourneyStore={version:1,active:'',profiles:[]};
export const profileLimit = 30;
export const noteLimit = 12000;
const projectIds = new Set(projects.map(project => project.id));
const notes = ['practice', 'plan', 'reflection'];
const milestones = ['learned', 'practiceDone', 'briefSaved', 'contacted'];
const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.length <= max;
const isTimestamp = (value: string) =>
  /^\d{4}-\d\d-\d\dT/.test(value) && Number.isFinite(Date.parse(value));

function validPortfolioMedia(value:unknown): value is PortfolioMedia {
  if (!isObject(value) || !isText(value.id,80) || !isText(value.caption,180)
    || (value.kind!=='photo' && value.kind!=='reel') || typeof value.url!=='string' || value.url.length>2000) return false;
  return validProfileUrl(value.url);
}

function validProfileUrl(value:unknown) {
  if (typeof value!=='string' || value.length>2000) return false;
  try {
    const url=new URL(value);
    return url.protocol==='https:' && !url.username && !url.password;
  } catch { return false; }
}

function validProfileImage(value:unknown,limit:number) {
  return typeof value==='string' && value.length<=limit && (!value || /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value));
}

function validProfile(value: unknown): value is JourneyProfile {
  if (!isObject(value)) return false;
  const {id, name, interests, active, availability, contribution, created, records, identity, featured, portfolioMedia} = value;
  return isText(id, 80) && !!id.trim() && isText(name, 80) && !!name.trim()
    && Array.isArray(interests) && new Set(interests).size === interests.length
    && interests.every(interest => projectIds.has(interest)) && (interests.length ? interests.includes(active) : active === '')
    && isText(availability, 100) && isText(contribution, 100) && isText(created, 30) && isTimestamp(created)
    && (identity === undefined || (isObject(identity) && isText(identity.headline,120) && isText(identity.location,80)
      && isText(identity.about,2000) && validProfileImage(identity.photo,180000)
      && (identity.handle===undefined || (typeof identity.handle==='string' && /^[a-z0-9._]{0,30}$/.test(identity.handle)))
      && (identity.website===undefined || identity.website==='' || validProfileUrl(identity.website))
      && (identity.cover===undefined || validProfileImage(identity.cover,440000))
      && (identity.coverStyle===undefined || (typeof identity.coverStyle==='string' && ['royal','forest','water','bronze'].includes(identity.coverStyle)))
      && (identity.coverPosition===undefined || (typeof identity.coverPosition==='string' && ['top','center','bottom'].includes(identity.coverPosition)))))
    && (featured === undefined || (Array.isArray(featured) && featured.length<=6 && featured.every(item=>isText(item,180))))
    && (portfolioMedia === undefined || (Array.isArray(portfolioMedia) && portfolioMedia.length<=100 && portfolioMedia.every(validPortfolioMedia)
      && new Set(portfolioMedia.map(item=>item.id)).size===portfolioMedia.length))
    && isObject(records) && Object.entries(records).every(([project, record]) =>
      projectIds.has(project) && isObject(record) && Object.entries(record).every(([key, field]) =>
        isText(field, noteLimit) && (notes.includes(key)
          || (milestones.includes(key) && isTimestamp(field))
          || (key === 'date' && (field === '' || /^\d{4}-\d\d-\d\d$/.test(field))))));
}

export function validJourney(value: unknown): value is JourneyStore {
  if (!isObject(value)) return false;
  const {version, active, profiles} = value;
  return version === 1 && typeof active === 'string' && Array.isArray(profiles)
    && profiles.length <= profileLimit && profiles.every(validProfile)
    && new Set(profiles.map(profile => profile.id)).size === profiles.length
    && (active === '' || profiles.some(profile => profile.id === active));
}

export function readJourney(): JourneyStore {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(journeyKey) ?? 'null');
    return validJourney(value) ? value : emptyJourney;
  } catch {
    return emptyJourney;
  }
}

export function mergeJourney(current: JourneyStore, backup: JourneyStore): JourneyStore {
  const existing = new Set(current.profiles.map(profile => profile.id));
  const additions = backup.profiles.filter(profile => !existing.has(profile.id));
  if (current.profiles.length + additions.length > profileLimit) throw new RangeError('Profile limit exceeded');
  return {...current, profiles: [...current.profiles, ...additions], active: current.active || backup.active};
}

export function nextJourneyStep(profile: JourneyProfile, project: string) {
  const record = profile.records[project] ?? {};
  if (!record.learned) return 'learn';
  if (!record.practiceDone) return 'practice';
  return record.contacted || record.briefSaved ? 'reflect' : 'act';
}

function saveProjectProgress(id: string, update: (record: ProjectRecord) => ProjectRecord) {
  const store = readJourney();
  const profile = store.profiles.find(item => item.id === store.active);
  if (!profile || !profile.interests.includes(id)) return;
  const previous = profile.records[id] ?? {};
  const records = {...profile.records, [id]: {...previous, ...update(previous)}};
  try {
    localStorage.setItem(journeyKey, JSON.stringify({
      ...store,
      profiles: store.profiles.map(item => item.id === profile.id ? {...item, records} : item),
    }));
  } catch {
    // Work remains saved in its original workspace.
  }
}

export function saveProjectPractice(id: string, practice: string) {
  saveProjectProgress(id, record => ({
    practice: practice.slice(0, noteLimit), practiceDone: record.practiceDone ?? new Date().toISOString(),
  }));
}

export function saveProjectBrief(id: string, plan: string) {
  saveProjectProgress(id, record => ({
    plan: plan.slice(0, noteLimit), briefSaved: record.briefSaved ?? new Date().toISOString(),
  }));
}
