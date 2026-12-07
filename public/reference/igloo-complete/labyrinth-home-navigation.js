const params=new URLSearchParams(location.search);
export const homeNavigation={
  chapter:params.get('walkthroughScene'),
  project:params.get('project'),
  choosing:params.get('walkthroughChoosing')==='1',
  managed:params.get('managedWalkthrough')==='1',
  active:true,
};

export function networkOwnsHomepageOverlay(controller) {
  // The compositor blends both scenes, but only the scene at the viewport center owns the controls.
  const network=controller.scrollComposers?.at(-1)?.passes[0]?.scene;
  return Number.isFinite(network?.__top) && controller.scroll.y+.5>=network.__top;
}

export function openHomeDestination(href) {
  if (homeNavigation.managed) {
    parent.postMessage({source:'labyrinth-igloo',type:'navigate',href:String(href)},location.origin);
  } else {
    parent.location.assign(href);
  }
}

addEventListener('message',event=>{
  if (event.origin!==location.origin || event.source!==parent || event.data?.source!=='labyrinth-shell'
    || event.data.type!=='scene') return;
  const {active,managed,chapter,project,choosing}=event.data;
  Object.assign(homeNavigation,{active,managed,chapter,project,choosing});
  dispatchEvent(new Event('labyrinth-home-scene'));
});

addEventListener('click',event=>{
  if (!homeNavigation.managed || event.defaultPrevented || event.button!==0 ||
    event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
  const link=event.target.closest?.('a[href][target="_top"]');
  if (!link) return;
  const url=new URL(link.href);
  if (url.origin!==location.origin || (!url.searchParams.has('entry') && !url.searchParams.has('view'))) return;
  event.preventDefault();
  openHomeDestination(url);
});
