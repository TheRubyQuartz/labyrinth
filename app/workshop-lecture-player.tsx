import {useEffect, useRef, useState, type ReactNode} from 'react';
import {ArrowLeft, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, FileText, Maximize, Minimize, Pause, Play, Volume2} from 'lucide-react';

type Props = {
  title:string;posterSrc:string;index:number;total:number;minutes:number;open:boolean;onOpen:(open:boolean)=>void;
  onNavigate:(index:number)=>void;complete:boolean;onComplete:()=>void;children:ReactNode;
};

export default function LecturePlayer({title,posterSrc,index,total,minutes,open,onOpen,onNavigate,complete,onComplete,children}:Props) {
  const stage=useRef<HTMLElement>(null);
  const reading=useRef<HTMLDivElement>(null);
  const speech=useRef<SpeechSynthesisUtterance|null>(null);
  const [narrating,setNarrating]=useState(false);
  const [rate,setRate]=useState(1);
  const [progress,setProgress]=useState(0);
  const [full,setFull]=useState(false);
  const [status,setStatus]=useState('');
  const speechAvailable=typeof window!=='undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const fullscreenAvailable=typeof document!=='undefined' && document.fullscreenEnabled;

  useEffect(()=>{
    setProgress(0);
    if (reading.current) reading.current.scrollTop=0;
    setNarrating(false);
    setStatus('');
    return ()=>{
      if (speech.current) {
        speech.current.onend=null;
        speech.current.onerror=null;
        window.speechSynthesis.cancel();
        speech.current=null;
      }
    };
  },[index,open]);

  useEffect(()=>{
    const update=()=>setFull(document.fullscreenElement===stage.current);
    document.addEventListener('fullscreenchange',update);
    return ()=>document.removeEventListener('fullscreenchange',update);
  },[]);

  function toggleNarration() {
    if (narrating) {
      window.speechSynthesis.cancel();
      setNarrating(false);
      return;
    }
    const source=reading.current?.querySelector('.wc-transcript-body');
    const text=(source instanceof HTMLElement ? source.innerText : '').replace(/\s+/g,' ').trim();
    if (!text) return;
    const browserVoice=window.speechSynthesis.getVoices().find(voice=>voice.localService && voice.lang.startsWith('en'));
    if (!browserVoice) { setStatus('An English reading voice is unavailable on this device.'); return; }
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.voice=browserVoice;
    utterance.rate=rate;
    utterance.onend=()=>{setNarrating(false);speech.current=null;};
    utterance.onerror=()=>{setNarrating(false);speech.current=null;};
    speech.current=utterance;
    setStatus('');
    setNarrating(true);
    window.speechSynthesis.speak(utterance);
  }

  return <article ref={stage} className="wc-lecture" id="wc-lessons" aria-label={title} data-lecture-open={open}>
    <div className="wc-screen">
      {open ? <div ref={reading} className="wc-reading" tabIndex={0} aria-label="Lecture text" onScroll={event=>{
        const element=event.currentTarget;
        const max=element.scrollHeight-element.clientHeight;
        setProgress(max>0?element.scrollTop/max:0);
      }}>
        <div className="wc-body">
          <div className="wc-meta"><BookOpen size={15}/><span>Lecture {index+1} of {total}</span><span>{minutes} min</span></div>
          <h2 id="wc-title" tabIndex={-1}>{title}</h2>
          <div className="wc-transcript-body">{children}</div>
          <button type="button" className="wc-secondary wc-mark" aria-pressed={complete} onClick={onComplete}>
            <Check size={16}/>{complete?'Completed':'Mark complete'}
          </button>
        </div>
      </div> : <>
        <img className="wc-screen-poster" src={posterSrc} alt="" decoding="async"/>
        <button type="button" className="wc-screen-play" aria-label={'Start lecture: '+title} onClick={()=>onOpen(true)}><Play size={43} fill="currentColor"/></button>
      </>}
      {index>0 && <button type="button" className="wc-screen-step wc-screen-prev" aria-label="Previous lecture" onClick={()=>onNavigate(index-1)}><ChevronLeft size={22}/></button>}
      {index<total-1 && <button type="button" className="wc-screen-step wc-screen-next" aria-label="Next lecture" onClick={()=>onNavigate(index+1)}><ChevronRight size={22}/></button>}
    </div>
    <div className="wc-player-controls">
      <progress aria-label="Reading progress" value={progress} max={1}/>
      <div className="wc-control-row">
        <button type="button" className="wc-player-icon" aria-label={open?'Close lecture':'Start lecture'} onClick={()=>onOpen(!open)}>
          {open?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}
        </button>
        {index>0 && <button type="button" className="wc-player-icon" aria-label="Go to previous lecture" onClick={()=>onNavigate(index-1)}><ArrowLeft size={17}/></button>}
        {index<total-1 && <button type="button" className="wc-player-icon" aria-label="Go to next lecture" onClick={()=>onNavigate(index+1)}><ArrowRight size={17}/></button>}
        <span>Lecture {index+1} / {total}</span>
        <div className="wc-control-right">
          {speechAvailable && open && <><button type="button" className="wc-player-icon" aria-label={narrating?'Stop read aloud':'Read aloud'} onClick={toggleNarration}>
            {narrating?<Pause size={17}/>:<Volume2 size={18}/>}
          </button><select aria-label="Reading voice speed" value={rate} onChange={event=>setRate(Number(event.currentTarget.value))} disabled={narrating}>
            <option value={.75}>0.75×</option><option value={1}>1×</option><option value={1.25}>1.25×</option><option value={1.5}>1.5×</option>
          </select></>}
          <button type="button" className="wc-player-icon" aria-label={open?'Hide lecture text':'Show lecture text'} aria-expanded={open} onClick={()=>onOpen(!open)}><FileText size={18}/></button>
          {fullscreenAvailable && <button type="button" className="wc-player-icon" aria-label={full?'Exit fullscreen':'Fullscreen'} onClick={async()=>{
            try { if (full) await document.exitFullscreen(); else await stage.current?.requestFullscreen(); }
            catch { setStatus('Fullscreen is unavailable in this view.'); }
          }}>{full?<Minimize size={18}/>:<Maximize size={18}/>}</button>}
        </div>
      </div>
      {status && <p className="wc-player-status" role="status">{status}</p>}
    </div>
  </article>;
}
