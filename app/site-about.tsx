import {useEffect} from 'react';
import {ArrowRight} from 'lucide-react';
import {SiteHeader} from './primary-navigation';
import './conservation-journey.css';

export default function SiteAbout() {
  useEffect(()=>{document.title='About | Labyrinth';},[]);
  return <div className="cj-page">
    <SiteHeader active="about"/>
    <main className="cj-wrap">
      <section className="cj-hero">
        <h1>About Labyrinth</h1>
        <p>Labyrinth helps you choose a conservation project, investigate it in Archive, develop practical skills in Workshop, and prepare work or questions to share in Network.</p>
      </section>
      <section className="cj-panel">
        <h2>Sources and saved work</h2>
        <p>Archive entries cite their sources and show the dates and scope of the evidence. Journeys, practice, and drafts save in this browser.</p>
        <div className="cj-actions">
          <a className="cj-primary" href="?view=onboarding">Onboarding Guide <ArrowRight size={16}/></a>
          <a href="./reference/igloo-complete/provenance.json">Asset credits</a>
        </div>
      </section>
    </main>
  </div>;
}
