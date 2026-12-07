import {useEffect, useRef, useState} from 'react';

const views = [
  ['overview', 'Overview'],
  ['movement', 'Location and movement'],
  ['interactive', 'Observations'],
  ['ecology', 'Ecology'],
  ['assessments', 'Assessments'],
  ['history', 'Measurements'],
  ['connections', 'Related records and sources'],
] as const;
type View = typeof views[number][0];

/** Keep original sections and deep links mounted while displaying one view. */
export function ArchiveRecordView() {
  const selector = useRef<HTMLLabelElement>(null);
  const [view, setView] = useState<View>('overview');
  const [available, setAvailable] = useState<View[]>(['overview']);

  useEffect(() => {
    const article = selector.current?.closest('article');
    if (!article) return;
    const marked: HTMLElement[] = [];
    let current: View = 'overview';
    for (const element of Array.from(article.children)) {
      if (!(element instanceof HTMLElement) || element === selector.current
        || element.id === 'article-title' || element.hasAttribute('data-archive-return')) continue;
      const key = views.find(([id]) => id === element.id)?.[0];
      if (key) current = key;
      if (element.classList.contains('insight') || element.id === 'article-see-also') current = 'connections';
      element.dataset.recordPane = current;
      marked.push(element);
    }
    setAvailable([...new Set(marked.map(element => element.dataset.recordPane as View))]);

    function revealAnchor() {
      const anchor = document.getElementById(location.hash.slice(1));
      if (!anchor || !article?.contains(anchor)) return;
      if (anchor.id === 'article-title') { setView('overview'); return; }
      const pane = anchor.closest<HTMLElement>('[data-record-pane]')?.dataset.recordPane as View | undefined;
      if (pane) setView(pane);
    }
    window.addEventListener('hashchange', revealAnchor);
    revealAnchor();
    return () => {
      window.removeEventListener('hashchange', revealAnchor);
      marked.forEach(element => { delete element.dataset.recordPane; });
      delete article.dataset.recordView;
    };
  }, []);

  useEffect(() => {
    const article = selector.current?.closest('article');
    if (article) article.dataset.recordView = view;
    if (view === 'movement') requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }, [view]);

  return <label className="archive-record-view" ref={selector}>
    <span className="sr-only">Record view</span>
    <select value={view} onChange={event => setView(event.currentTarget.value as View)}>
      {views.filter(([id]) => available.includes(id)).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}
