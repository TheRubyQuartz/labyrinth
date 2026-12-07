import {BookOpen, ClipboardCheck, GraduationCap, Pencil, PlayCircle} from 'lucide-react';
import {culturalHistoryModules} from './workshop-cultural-history-units';

const culturalHistoryLectures = [
  {name:'Reading a place through time', minutes:3, body:<>
    <p>Places collect overlapping histories. A map may record an official land use while a resident remembers a path, meeting point, or seasonal activity that the map leaves out. Cultural history starts by asking why each record exists and what it can tell you.</p>
    <h3>What you’ll produce</h3>
    <p>An evidence table and a short account of one change in how a place was used. You’ll attribute each claim, mark gaps, and end with a question that a third source could help answer.</p>
    <h3>Materials</h3>
    <p>Choose a site you can locate on a map. Bring two records about its past, such as a dated photograph, a municipal plan, a newspaper clipping, or an interview you’re allowed to use. The worked example supplies practice records if you’re starting without sources.</p>
  </>},
  {name:'Compare sources and weigh claims', minutes:8, body:<>
    <h3>Record the context</h3>
    <p>Give each source a short name and record its creator, creation date, period described, intended audience, and purpose. A story recorded in 2022 may describe 1998. Keep both dates so the interview stays useful without making it look like a record created at the time.</p>
    <h3>Separate the statement from the inference</h3>
    <p>Copy the smallest relevant passage or describe the visible feature. In a separate column, write what it suggests. For example, “the plan labels this parcel as a landing” supports an official designation. Regular boat use would need additional evidence, such as a landing register or observations.</p>
    <h3>Compare scope before judging disagreement</h3>
    <p>Check whether the records cover the same location, period, and activity. A weekday inspection and a memory of weekend use can both be accurate. If an actual conflict remains, say what each record can establish and what further evidence might resolve it.</p>
    <h3>Account for whose experience appears</h3>
    <p>List the groups each account makes visible. An agency report may represent permit holders. A resident may know informal users. Identify an absent viewpoint and turn it into a specific research question.</p>
  </>},
  {name:'Worked example · A riverside landing', minutes:9, body:<>
    <p>These fictional records describe one landing from different perspectives. Use them to practice matching claims to evidence.</p>
    <div className="wc-evidence" role="region" aria-label="Example evidence table" tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Record</th><th scope="col">What it supports</th><th scope="col">Open question</th></tr></thead>
        <tbody>
          <tr><th scope="row">1987 municipal plan</th><td>The north end was designated for commercial loading.</td><td>How often did loading happen and who had access?</td></tr>
          <tr><th scope="row">2019 interview about the late 1980s</th><td>One resident recalls families fishing from the south steps on Sundays.</td><td>How widespread was the practice, and did the steps stay accessible year-round?</td></tr>
          <tr><th scope="row">2003 dated photograph</th><td>A public access sign was visible at the north gate when the photo was taken.</td><td>When was public access established and what areas did it cover?</td></tr>
        </tbody>
      </table>
    </div>
    <h3>Put the evidence into a paragraph</h3>
    <blockquote>The 1987 plan designated the north end for commercial loading. An interview recorded in 2019 describes Sunday fishing from the south steps in the same period. A 2003 photograph shows a public access sign at the north gate. These records leave the timing and extent of any change in access open.</blockquote>
    <p>The next source could be a dated notice opening the gate, a port log, or a second interview with someone who used the steps. Each could address a different gap.</p>
  </>},
  {name:'Practice · Build an evidence table', minutes:20, body:<>
    <ol>
      <li><strong>Define the site.</strong> Write its name, the boundaries you’ll use, and the period you’re comparing.</li>
      <li><strong>Record two observations.</strong> For each record, note the creator, date, intended audience, and one passage or visible detail. Locate the observation so someone else can find it.</li>
      <li><strong>Compare the accounts.</strong> Make three columns labelled Claim, Source context, and Uncertainty. If the sources seem to conflict, test whether they describe the same people, period, and part of the site.</li>
      <li><strong>Write a synthesis.</strong> In 100–150 words, explain what changed or what the sources suggest may have changed. Attribute both sources. End with a named record or group that could answer an open question.</li>
    </ol>
    <p>For a conservation journey, use the comparison to identify who has used or cared for the habitat in different periods. Note whose perspective would be important to hear before recommending an action.</p>
  </>},
  {name:'Review · Check your interpretation', minutes:6, body:<>
    <p>Check your evidence table before sharing it. Each claim should point to a source, and each unresolved question should identify what’s missing.</p>
    <details><summary>A 2020 interview describes a flood in 1975. Which date goes in the table?</summary><p>Both. Record 2020 as the interview date and 1975 as the period described. That preserves when the memory was recorded and when the reported event happened.</p></details>
    <details><summary>One record omits weekend fishing. Does that settle whether it happened?</summary><p>Check whether the creator had a reason or an opportunity to record it. A commercial permit list may omit informal users by design. Look for records that would capture weekend activities.</p></details>
    <details><summary>What can you say if two sources still disagree?</summary><p>Attribute each version, state the point of disagreement, and identify what would help resolve it. Use a firm conclusion only for the parts both the claim and the evidence support.</p></details>
  </>},
];

const starterLectures = culturalHistoryLectures.map((unit, index)=>({
  ...unit,
  id:String(index),
  icon:[GraduationCap,BookOpen,PlayCircle,Pencil,ClipboardCheck][index],
  practice:index===3,
}));

const modules = culturalHistoryModules.map(module=>({
  name:module.name,
  lectures:module.lectures.map(unit=>({
    id:unit.id,
    name:unit.name,
    minutes:unit.minutes,
    icon:BookOpen,
    practice:true,
    body:<>
      <p>{unit.teaching}</p>
      <h3>Worked example</h3>
      <p>{unit.example}</p>
      <section className="wc-exercise"><h3>Exercise</h3><p>{unit.exercise}</p></section>
    </>,
  })),
}));

const course = [
  {name:'Start here',lectures:starterLectures.slice(0,3)},
  ...modules.map(module=>module.name==='Capstone and peer review'
    ? {...module,lectures:[starterLectures[3],...module.lectures,starterLectures[4]]}
    : module),
];

export const culturalHistoryCourse = {
  lectures:course.flatMap(group=>group.lectures),
  groups:course.map(group=>({name:group.name,ids:group.lectures.map(unit=>unit.id)})),
  description:'Build a documented history of a place from plans, maps, photographs, oral histories, and public records. Use a fictional riverside landing to learn the methods, then apply them to a site from your conservation journey.',
  outcomes:[
    'Build a traceable evidence table, map, and timeline.',
    'Compare records, weigh conflicting accounts, and explain uncertainty.',
    'Produce and review an illustrated history and a conservation decision brief.',
  ],
};
