import {projects} from './conservation-journey-data';

const key='labyrinth-walkthrough-v1';
export const walkthroughChange='labyrinth-walkthrough-change';
export const walkthroughRoute='labyrinth-walkthrough-route';
export const walkthroughLocationChange='labyrinth-walkthrough-location-change';
export const walkthroughTaskComplete='labyrinth-walkthrough-task-complete';
export const newJourneyDraftKey='labyrinth-new-journey-draft';
export type WalkthroughState={step:string; project?:string; suggested?:string; skill?:string; choosing:boolean; paused?:boolean};
export type WalkthroughTask='classroom'|'workshop-complete'|'practice-save'|'network-post'|'collaborate-save';

export function completeWalkthroughTask(task:WalkthroughTask) {
  dispatchEvent(new CustomEvent(walkthroughTaskComplete,{detail:task}));
}

export function readWalkthrough(profile:string):WalkthroughState|null {
  try {
    const value=JSON.parse(sessionStorage.getItem(key+':'+profile) ?? 'null');
    return value && typeof value.step==='string' && typeof value.choosing==='boolean'
      && (!value.skill || typeof value.skill==='string' && /^[a-z-]+$/.test(value.skill))
      && (!value.project || projects.some(project=>project.id===value.project)) ? value : null;
  } catch { return null; }
}

export function saveWalkthrough(profile:string, state:WalkthroughState|null) {
  try {
    const item=key+':'+profile;
    if (state) sessionStorage.setItem(item,JSON.stringify(state));
    else sessionStorage.removeItem(item);
    dispatchEvent(new Event(walkthroughChange));
    return true;
  } catch { return false; }
}

export function beginWalkthrough(profile:string, suggested?:string) {
  if (!saveWalkthrough(profile,{step:'globe',suggested,choosing:true})) return false;
  navigateWalkthrough(walkthroughHome('projects',suggested,true));
  return true;
}

export function walkthroughDestination(href:string) {
  try {
    const url=new URL(href,location.href);
    if (url.origin!==location.origin || url.pathname!==location.pathname ||
      url.search===location.search) return null;
    const view=url.searchParams.get('view');
    return url.searchParams.has('entry') || url.searchParams.has('walkthroughScene') ||
      ['projects','archive','workshop','social','network','progress','onboarding','map','marketplace','news'].includes(view ?? '')
      ? url : null;
  } catch { return null; }
}

export function navigateWalkthrough(href:string) {
  const url=walkthroughDestination(href);
  if (!url) { location.assign(href);return; }
  history.pushState({labyrinthWalkthrough:true},'',url);
  window.scrollTo(0,0);
  dispatchEvent(new Event(walkthroughRoute));
}

export function walkthroughHome(section:string, project?:string, choosing=!project) {
  const params=new URLSearchParams({walkthroughScene:section});
  if (project) params.set('globeProject',project);
  if (section==='projects' && choosing) params.set('walkthroughChoosing','1');
  return '?'+params;
}
