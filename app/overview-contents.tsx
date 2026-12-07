import {useRef, useState, type ReactNode} from 'react';
import {List} from 'lucide-react';
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger} from '@/components/ui/sheet';
import './overview-contents.css';

type Link = (target: string, label: string) => ReactNode;

export function OverviewContents({children, onNavigate}: {
  children: (link: Link) => ReactNode;
  onNavigate?: (target: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const destination = useRef<string | null>(null);

  function link(target: string, label: string) {
    return <a href={'#' + target} onClick={event => {
      event.preventDefault();
      destination.current = target;
      setOpen(false);
    }}>{label}</a>;
  }

  function jump(event: Event) {
    const target = destination.current;
    if (!target) return;
    destination.current = null;
    event.preventDefault();
    const url = new URL(location.href);
    const previous = url.href;
    url.hash = target;
    if (url.href !== previous) history.pushState({}, '', url);
    if (onNavigate) { onNavigate(target); return; }
    dispatchEvent(new HashChangeEvent('hashchange', {oldURL: previous, newURL: url.href}));
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const element = document.getElementById(target);
      if (!element) return;
      for (let parent: HTMLElement | null = element; parent; parent = parent.parentElement) {
        if (parent instanceof HTMLDetailsElement) parent.open = true;
      }
      element.tabIndex = -1;
      element.focus({preventScroll: true});
      element.scrollIntoView({block: 'start'});
    }));
  }

  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger className="overview-contents-trigger" aria-label="Open table of contents" title="Contents"><List size={21}/></SheetTrigger>
    <SheetContent side="left" className="contents-panel overview-contents-panel" aria-describedby={undefined} onCloseAutoFocus={jump}>
      <SheetHeader><SheetTitle>Contents</SheetTitle></SheetHeader>
      <nav className="article-toc" aria-label="Table of contents">{children(link)}</nav>
    </SheetContent>
  </Sheet>;
}
