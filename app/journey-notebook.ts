import {activeJourneyId,journeyStorageKey,profileStorage,readProfileJson} from './journey-profile-storage';

export type NotebookEntry={
  id:string;section:'Archive'|'Workshop'|'Network';title:string;text:string;updated:string;
};
const key='labyrinth-quest-notebook';
export const questLogChange='labyrinth-quest-log-change';

export function readNotebook(projectId=activeJourneyId()):NotebookEntry[] {
  const value=readProfileJson(journeyStorageKey(key,projectId));
  if (!Array.isArray(value)) return [];
  return value.filter((entry):entry is NotebookEntry=>entry && typeof entry.id==='string'
    && ['Archive','Workshop','Network'].includes(entry.section)
    && typeof entry.text==='string' && typeof entry.title==='string' && typeof entry.updated==='string');
}

export function saveNotebookEntry(entry:Omit<NotebookEntry,'updated'>,projectId=activeJourneyId()) {
  const existing=readNotebook(projectId).filter(item=>item.id!==entry.id);
  const next=entry.text.trim()?[{...entry,updated:new Date().toISOString()},...existing]:existing;
  profileStorage.setItem(journeyStorageKey(key,projectId),JSON.stringify(next));
  dispatchEvent(new Event(questLogChange));
}
