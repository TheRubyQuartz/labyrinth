import {useState} from 'react';
import {ArrowRight,Bookmark,X} from 'lucide-react';

export const openQuestLog='labyrinth-open-quest-log';
export type SavedSection='projects'|'archive'|'workshop'|'network';

function openSavedEntries(section:SavedSection) {
  dispatchEvent(new CustomEvent(openQuestLog,{detail:section}));
}

export function SavedEntriesStrip({section,hidden=false}:{section:SavedSection;hidden?:boolean}) {
  const [visible,setVisible]=useState(true);
  if (hidden || !visible) return null;
  return <aside className="lab-saved-strip" data-saved-section={section} aria-label="Saved entries">
    <Bookmark size={24} aria-hidden="true"/>
    <button className="lab-saved-action" type="button" onClick={()=>openSavedEntries(section)}
      aria-haspopup="dialog" aria-controls="project-quest-log">
      Your saved entries <ArrowRight size={16} aria-hidden="true"/>
    </button>
    <button className="lab-saved-dismiss" type="button" aria-label="Dismiss saved entries banner" onClick={()=>setVisible(false)}>
      <X size={18} aria-hidden="true"/>
    </button>
  </aside>;
}
