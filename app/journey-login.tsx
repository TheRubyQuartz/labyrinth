import {useEffect, useState, type FormEvent} from 'react';
import {ArrowRight, Compass, UserRound} from 'lucide-react';
import {journeyKey, mergeJourney, profileLimit, readJourney, validJourney, type JourneyProfile} from './conservation-journey-data';
import './journey-login.css';

export default function JourneyLogin() {
  const [store, setStore] = useState(readJourney);
  const [creating, setCreating] = useState(!store.profiles.length);
  const [chosen, setChosen] = useState(store.active || store.profiles[0]?.id || '');
  const [status, setStatus] = useState('');

  useEffect(() => { document.title = 'Enter Labyrinth'; }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = readJourney();
    let active = chosen;
    let profiles = current.profiles;
    if (creating) {
      const name = String(new FormData(event.currentTarget).get('name') ?? '').trim();
      if (!name) { setStatus('Enter a display name.'); return; }
      if (profiles.length >= profileLimit) { setStatus('This browser has reached its profile limit.'); return; }
      const profile: JourneyProfile = {
        id: crypto.randomUUID(), name, interests: [], active: '', availability: '', contribution: '',
        created: new Date().toISOString(), records: {},
      };
      active = profile.id;
      profiles = [...profiles, profile];
    } else if (!profiles.some(profile => profile.id === active)) {
      setStatus('Choose a device profile.');
      return;
    }
    try { localStorage.setItem(journeyKey, JSON.stringify({...current, active, profiles})); }
    catch { setStatus('Browser storage is unavailable. Enable it to enter Labyrinth.'); return; }
    location.replace(creating ? '?view=onboarding' : '?view=progress');
  }

  async function importBackup(file?: File) {
    if (!file) return;
    try {
      if (file.size > 12_000_000) throw new Error();
      const value: unknown = JSON.parse(await file.text());
      if (!validJourney(value)) throw new Error();
      const current = readJourney();
      const merged = {...mergeJourney(current, value), active: current.active};
      localStorage.setItem(journeyKey, JSON.stringify(merged));
      setStore(merged);
      setChosen(merged.active || merged.profiles[0]?.id || '');
      setCreating(!merged.profiles.length);
      setStatus('Backup imported.');
    } catch {
      setStatus('Couldn’t import this Labyrinth backup.');
    }
  }

  return <main className="jl-page">
    <div className="jl-orbit" aria-hidden="true"><span/><i/><b/></div>
    <section className="jl-card" aria-labelledby="jl-heading">
      <Compass className="jl-mark" size={36} strokeWidth={1.3} aria-hidden="true"/>
      <h1 id="jl-heading">Enter Labyrinth</h1>
      <form onSubmit={submit}>
        {creating
          ? <label>Display name<input name="name" required maxLength={80} autoComplete="nickname" placeholder="Your name"/></label>
          : <label>Device profile<select value={chosen} onChange={event => setChosen(event.currentTarget.value)}>
            {store.profiles.map(profile => <option key={profile.id} value={profile.id}>{profile.name}</option>)}
          </select></label>}
        <button className="jl-primary" type="submit">
          {creating ? 'Create profile' : 'Sign in'} <ArrowRight size={18}/>
        </button>
      </form>
      {store.profiles.length > 0 && <button className="jl-switch" type="button" onClick={() => {
        setCreating(value => !value);
        setStatus('');
      }}><UserRound size={15}/> {creating ? 'Use an existing profile' : 'Create another profile'}</button>}
      <p className="jl-device">Profiles are stored in this browser and can be opened by anyone using it.</p>
      <details><summary>Import a journey backup</summary>
        <input type="file" aria-label="Choose a journey backup" accept=".json,application/json" onChange={event => {
          void importBackup(event.currentTarget.files?.[0]);
          event.currentTarget.value = '';
        }}/>
      </details>
      {status && <p className="jl-status" role="status">{status}</p>}
    </section>
  </main>;
}
