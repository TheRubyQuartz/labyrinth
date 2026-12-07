import {homeNavigation} from './labyrinth-home-navigation.js?v=4572aa1686b7';

export function installSceneScrollbar(controller) {
  if (document.querySelector('.lab-scene-scrollbar')) return;

  const range = document.createElement('input');
  range.type = 'range';
  range.min = '0';
  range.max = '10000';
  range.value = '0';
  range.className = 'lab-scene-scrollbar';
  range.setAttribute('aria-label', 'Homepage scroll position');
  range.setAttribute('aria-orientation', 'vertical');
  const style = document.createElement('style');
  style.textContent = '.lab-scene-scrollbar{position:fixed;right:3px;top:12%;height:76%;width:16px;writing-mode:vertical-lr;direction:ltr;z-index:80;accent-color:#aebdc6;opacity:.8;cursor:ns-resize}.lab-scene-scrollbar:hover,.lab-scene-scrollbar:focus-visible{opacity:1;outline:2px solid #e6edf2;outline-offset:2px}';
  document.head.append(style);
  document.body.append(range);

  function endOfJourney() {
    const last = controller.scrollComposers.at(-1)?.passes[0]?.scene;
    return last?.__top === undefined ? 0 : last.__top + (last.height - 1) / 2;
  }

  controller.clampHomepageScroll = position => Math.max(0, Math.min(endOfJourney(), position));

  controller.moveHomepageScroll = delta => {
    const end = endOfJourney();
    if (!end || controller.isDetailOpen) return;
    controller.stopAutoCenter();
    controller.scroll.targetY2 = controller.clampHomepageScroll(controller.scroll.targetY2 + delta);
  };

  let dragging = false;
  range.addEventListener('pointerdown', event => {
    dragging = true;
    event.stopPropagation();
  });
  for (const event of ['pointerup', 'pointercancel']) addEventListener(event, () => { dragging = false; });
  for (const event of ['mousedown', 'touchstart']) range.addEventListener(event, e => e.stopPropagation());
  range.addEventListener('wheel', event => {
    event.preventDefault();
    event.stopPropagation();
    controller.moveHomepageScroll(event.deltaY * controller.scrollMultiplier);
  }, {passive: false});

  range.addEventListener('keydown', event => {
    event.stopPropagation();
    const current = Number(range.value);
    const next = {
      Home: 0,
      End: Number(range.max),
      ArrowDown: current + 180,
      ArrowUp: current - 180,
      PageDown: current + 1000,
      PageUp: current - 1000,
    }[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    range.value = String(next);
    seek();
  });

  function seek() {
    const end = endOfJourney();
    if (!end) return;
    const position = Number(range.value) / Number(range.max) * end;
    seekTo(position);
  }

  function seekTo(position) {
    controller.stopAutoCenter();
    controller.scroll.y = controller.scroll.targetY1 = controller.scroll.targetY2 = position;
    controller.autoCenter.lastTarget = position;
    controller.autoCenter.needed = false;
  }

  let ready=false,lastScene;
  const render=controller.render.bind(controller);
  controller.render=()=>{if (!ready || homeNavigation.active) render();};
  function revealChapter() {
    if (!ready || !homeNavigation.active) {lastScene=undefined;return;}
    const name=homeNavigation.chapter;
    if (!name || name===lastScene) return;
    const index=['projects','archive','workshop','network'].indexOf(name);
    const scene=controller.scrollComposers[index]?.passes[0]?.scene;
    if (!scene || !Number.isFinite(scene.__top)) return;
    lastScene=name;
    if (index===0) seekTo(.15);
    else seekTo(scene.__top+(scene.height-1)/2);
  }
  addEventListener('labyrinth-home-ready',()=>{ready=true;revealChapter();},{once:true});
  addEventListener('labyrinth-home-scene',revealChapter);

  range.addEventListener('input', seek);
  setInterval(() => {
    if (!homeNavigation.active) return;
    range.disabled = controller.isDetailOpen;
    const end = endOfJourney();
    if (!dragging && end) range.value = String(controller.scroll.y / end * Number(range.max));
  }, 100);
}
