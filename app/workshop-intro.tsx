import {useEffect, useState} from 'react';
import {ArrowLeft, ArrowRight, Play} from 'lucide-react';
import {SiteHeader} from './primary-navigation';
import {projectFromSearch} from './conservation-journey-data';
import {skillNodes, workshopCourseHref} from './workshop-skills';
import {skillAreas} from './workshop-skill-areas';
import {fieldExamples} from './workshop-field-examples';
import './workshop-journey.css';
import './workshop-intro.css';

const slides = [
  {skill:'graphics', area:'data-visualization', unit:'technique', title:'Turn observations into a chart',
    text:'Choose a visual that keeps the date, unit, and survey coverage in view.'},
  {skill:'ecology', area:'gis', unit:'2', title:'Map the evidence',
    text:'Compare observation sites on a map and check the coordinate system before combining records.'},
  {skill:'composition', area:'recording', unit:'artifact', title:'Listen to a place',
    text:'Compare two microphone positions and document how the setup changes what you capture.'},
];

const mentees = [
  {name:'Avery Field', portrait:'avery', skill:'graphics', work:'A chart with an honest gap',
    area:'data-visualization', evidence:'Marked the missed survey year and kept the change in the survey boundary visible beside the data.'},
  {name:'Maya Reed', portrait:'maya', skill:'ecology', work:'A habitat monitoring plan',
    area:'habitat-conservation', evidence:'Picked a comparison site and kept the same observation schedule at both sites.'},
  {name:'Samira Chen', portrait:'samira', skill:'infrastructure', work:'A field sensor comparison',
    area:'sensors', evidence:'Compared two water-level sensors on accuracy, battery life, and how easily a volunteer could check the reading.'},
  {name:'Luis Ortega', portrait:'luis', skill:'composition', work:'A dawn recording log',
    area:'recording', evidence:'Compared recordings from sheltered and exposed microphone positions and logged weather and equipment settings.'},
  {name:'Nia Brooks', portrait:'nia', skill:'ecology', work:'A seasonal habitat map',
    area:'gis', evidence:'Mapped the same survey sites in two seasons, documenting the coordinate system and labeling unsurveyed areas.'},
];

const fieldPageSize=9;
const fieldPageCount=Math.ceil(fieldExamples.length/fieldPageSize);

const fieldVideos: Record<string, {id:string; title:string}> = {
  transport:{id:'ugDnC0iidL4',title:'NOAA Fisheries · Saildrones'},
  production:{id:'-FbvsDNCPIU',title:'Cornell Lab · Bird of Prey trailer'},
};

function CarouselControls({index, count, onChange, label}: {
  index:number; count:number; onChange:(index:number)=>void; label:string;
}) {
  return <div className="wi-carousel-controls" role="group" aria-label={label}>
    <button type="button" aria-label={'Previous '+label} onClick={()=>onChange((index+count-1)%count)}><ArrowLeft size={17}/></button>
    <span aria-live="polite">{index+1} / {count}</span>
    <button type="button" aria-label={'Next '+label} onClick={()=>onChange((index+1)%count)}><ArrowRight size={17}/></button>
  </div>;
}

function skillName(id:string) {
  return skillNodes.find(skill=>skill.id===id)?.name ?? id;
}

export default function WorkshopIntro() {
  const project=projectFromSearch(location.search);
  const skillsHref='?view=workshop&stage=skills'+(project?'&journey='+encodeURIComponent(project.id):'');
  const [slideIndex,setSlideIndex]=useState(0);
  const [fieldPage,setFieldPage]=useState(0);

  const [menteeIndex,setMenteeIndex]=useState(0);
  const slide=slides[slideIndex];
  const mentee=mentees[menteeIndex];
  const [playingField,setPlayingField]=useState<string>();
  const courseHref=(skill:string,area:string,unit?:string)=>
    workshopCourseHref(skill,area,project?.id)+(unit?'&unit='+unit:'');
  useEffect(()=>{document.title='Workshop | Labyrinth';},[]);

  return <div className="wj-app wi-page">
    <SiteHeader active="workshop"/>
    <main className="wj-main wi-main">
      <section className="wi-hero" aria-labelledby="wi-title">
        <div className="wi-intro">
          <h1 id="wi-title">Workshop</h1>
          <p>Choose a skill tree, take a lesson, and build something you can use in a conservation project.</p>
          <a className="wj-primary" data-walkthrough="workshop-skills" href={skillsHref}>View skills <ArrowRight size={17}/></a>
          <span className="wi-skill-count">12 skill trees</span>
        </div>
        <div className="wi-tree" aria-hidden="true">
          <div className="wi-tree-branches">
            <div className="wi-tree-branch"><span className="wi-node wi-node-earned"/><span className="wi-node"/></div>
            <div className="wi-tree-branch"><span className="wi-node wi-node-earned"/><span className="wi-node wi-node-next"/></div>
            <div className="wi-tree-branch"><span className="wi-node"/><span className="wi-node"/></div>
          </div>
          <div className="wi-tree-root"><span/></div>
          <div className="wi-tree-meter"><i/><i/><i/><i/><i/></div>
        </div>
      </section>

      <section className="wi-demo wi-section" aria-labelledby="wi-demo-title">
          <div className="wi-demo-head">
            <h2 id="wi-demo-title">Course preview</h2>
            <CarouselControls index={slideIndex} count={slides.length} onChange={setSlideIndex} label="course slide"/>
          </div>
          <div className="wi-slide" key={slide.skill} aria-live="polite">
            <img src={import.meta.env.BASE_URL+'workshop-photos/'+slide.skill+'.jpg'} alt="" decoding="async"/>
            <div className="wi-slide-content">
              <span className="wi-label">{skillName(slide.skill)}</span>
              <h3>{slide.title}</h3>
              <p>{slide.text}</p>
              <a className="wi-text-link" href={courseHref(slide.skill,slide.area,slide.unit)}>Open lesson <ArrowRight size={15}/></a>
            </div>
          </div>
      </section>

      <section className="wi-section" aria-labelledby="wi-field-title">
        <div className="wi-section-head">
          <h2 id="wi-field-title">Skills in Action</h2>
          {fieldPageCount>1 && <CarouselControls index={fieldPage} count={fieldPageCount} label="field examples page"
            onChange={page=>{setFieldPage(page);setPlayingField(undefined);}}/>}
        </div>
        <div className="wi-field-grid" key={fieldPage}>
          {fieldExamples.slice(fieldPage*fieldPageSize,(fieldPage+1)*fieldPageSize).map(field=>{
            const fieldArea=skillAreas[field.skill].flatMap(branch=>branch.areas).find(area=>area.id===field.area);
            const fieldVideo=fieldVideos[field.skill];
            return <article className="wi-field-example" key={field.skill}>
              <figure className="wi-field-media">
                {fieldVideo && playingField===field.skill
                  ? <iframe src={'https://www.youtube-nocookie.com/embed/'+fieldVideo.id+'?autoplay=1'}
                      title={fieldVideo.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
                  : <div className="wi-field-poster">
                      <img src={import.meta.env.BASE_URL+'workshop-field-photos/'+field.skill+'.jpg'} alt="" loading="lazy" decoding="async"/>
                      {fieldVideo && <button type="button" className="wi-watch" onClick={()=>setPlayingField(field.skill)}>
                        <Play size={16} fill="currentColor"/> Play film
                      </button>}
                    </div>}
              {field.skill==='health' && <figcaption>Deepwater Horizon response · U.S. Coast Guard</figcaption>}
              {field.skill==='athletics' && <figcaption>Nalini Nadkarni · University of Colorado Boulder</figcaption>}
              </figure>
              <div className="wi-field-copy">
                <span className="wi-label">{skillName(field.skill)} · {fieldArea?.name}</span>
                <h3>{field.title}</h3>
                <p className="wi-field-byline">{field.person} · {field.place}</p>
                <div className="wi-field-links">
                  <a className="wi-text-link" href={courseHref(field.skill,field.area)}>Learn the skill <ArrowRight size={15}/></a>
                  <a className="wi-source" href={field.url}>Source · {field.source}</a>
                </div>
              </div>
            </article>;
          })}
        </div>
      </section>

      <section className="wi-section" aria-labelledby="wi-mentee-title">
        <div className="wi-section-head">
          <h2 id="wi-mentee-title">Mentee Spotlight</h2><span className="wi-label">Sample profiles</span>
        </div>
        <div className="wi-mentee">
          <article aria-live="polite">
            <div className="wi-mentee-work" key={mentee.name}>
              <img className="wi-portrait" src={import.meta.env.BASE_URL+'mentee-portraits/'+mentee.portrait+'.jpg'}
                alt="" width="132" height="132" loading="lazy" decoding="async"/>
              <h3>{mentee.name}</h3>
              <span className="wi-label">{skillName(mentee.skill)}</span>
              <p><strong>{mentee.work}.</strong> {mentee.evidence}</p>
              <a className="wi-text-link" href={courseHref(mentee.skill,mentee.area,'artifact')}>Try the assignment <ArrowRight size={15}/></a>
            </div>
          </article>
          <div className="wi-mentee-dots" role="group" aria-label="Choose a mentee">
            {mentees.map(({name},index)=><button key={name} type="button" aria-label={'Show '+name}
              aria-pressed={menteeIndex===index} onClick={()=>setMenteeIndex(index)}><span/></button>)}
          </div>
        </div>
      </section>
    </main>
  </div>;
}
