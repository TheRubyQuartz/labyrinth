import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
const WorkshopJourney=lazy(()=>import('./workshop-journey'));
const Exploration=lazy(()=>import('./exploration'));
const SocialNetwork=lazy(()=>import('./social-network'));
const Destinations=lazy(()=>import('./labyrinth-destinations'));
import HomePage from './igloo-complete-home';
import './globals.css';
import './site-theme.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {new URLSearchParams(window.location.search).get('view')==='workshop' ? <Suspense fallback={<p role="status">Loading Workshop…</p>}><WorkshopJourney/></Suspense> : ['social','network'].includes(new URLSearchParams(window.location.search).get('view')||'') && new URLSearchParams(window.location.search).get('tab')!=='projects' ? <Suspense fallback={<p role="status">Loading Network…</p>}><SocialNetwork/></Suspense> : ['workshop','social','network'].includes(new URLSearchParams(window.location.search).get('view')||'') ? <Suspense fallback={<p role="status">Loading Labyrinth…</p>}><Destinations/></Suspense> : new URLSearchParams(window.location.search).has('entry') || new URLSearchParams(window.location.search).has('view') ? <Suspense fallback={<p role="status">Loading Labyrinth…</p>}><Exploration /></Suspense> : <HomePage />}
  </StrictMode>,
);

