import {projects,projectNetworkHref} from './conservation-journey-data';
import {safeMediaUrl} from './network-model';
import {walkthroughHome,type WalkthroughState,type WalkthroughTask} from './journey-walkthrough-state';

type Completion=
  | {kind:'visible'|'click'|'change';selector:string}
  | {kind:'input';selector:string;valid?:(source:Document)=>boolean}
  | {kind:'signal';task:WalkthroughTask}
  | {kind:'route'};

export type WalkthroughStep={
  id:string;section:number;page:string;href:string;target:string;
  title:string;task:string;result?:string;frame?:boolean;
  completion?:Completion;
  nextLabel?:string;
};

function mediaReady(source:Document) {
  const media=source.querySelector<HTMLTextAreaElement>('.sn-composer textarea:not(#network-composer)');
  const description=source.querySelector<HTMLInputElement>('.sn-composer input');
  const links=media?.value.split('\n').map(line=>line.trim()).filter(Boolean) ?? [];
  const video=!!source.querySelector('[aria-label="Add video"][aria-pressed="true"]');
  return Boolean(description?.value.trim() && links.length && links.length<=(video?1:4) && links.every(safeMediaUrl));
}

const recommendedEntries:Record<string,string>={
  'amazon-reforestation':'RG-007',amazon:'RG-007',rhino:'SP-004',elephants:'SP-003',reef:'RG-005',
  galapagos:'RG-004','great-green-wall':'TL-007',borneo:'TL-007',
};

export function stepsFor(state:WalkthroughState):WalkthroughStep[] {
  const project=projects.find(item=>item.id===state.project);
  const journey=project?'&journey='+encodeURIComponent(project.id):'';
  const globe=walkthroughHome('projects',project?.id ?? state.suggested,!project);
  const picker='?view=projects&start=1';
  const briefing=project?'?view=projects&project='+encodeURIComponent(project.id):picker;
  const archiveHome=walkthroughHome('archive',project?.id);
  const archive='?view=archive'+journey;
  const record=project?.archiveEntries?.[0]?.id ?? (project && recommendedEntries[project.id]) ?? 'SP-001';
  const entry='?entry='+record+journey;
  const suggestion=project?.theme.includes('communities')?'community':'ecology';
  const skill=state.skill ?? suggestion;
  const area=skill===suggestion?(skill==='community'?'civic-life':'habitat-conservation'):undefined;
  const workshop='?view=workshop'+journey;
  const directory=workshop+'&stage=skills';
  const tree=workshop+'&stage=tree&lesson='+skill;
  const classroom=workshop+'&stage=classroom&lesson='+skill+(area?'&area='+area:'');
  const networkHome=walkthroughHome('network',project?.id);
  const network='?view=social'+journey;
  const collaborate=project?projectNetworkHref(project.id):'?view=social&tab=collaborate';
  const progress='?view=progress'+(project?'&project='+encodeURIComponent(project.id):'');

  return [
    {id:'globe',section:0,page:'home:projects',href:globe,frame:true,target:'.lab-project-finder-launch button',
      completion:{kind:'visible',selector:'#lab-project-results:not([hidden]) input'},
      title:'Open the project finder',
      task:'You’re on the homepage. Click the outlined Find a project button on the globe.',
      result:'A search box and a list of projects open.'},
    {id:'globe-search',section:0,page:'home:projects',href:globe,frame:true,target:'#lab-project-results input, .lab-project-finder-launch button',
      completion:{kind:'input',selector:'#lab-project-results input'},
      title:'Search by name or place',
      task:`Click Search projects and type ${project?.id==='bay'?'“Chesapeake”':'“Amazon”'} to see how the list changes. If the box is closed, click Find a project first.`,
      result:'Only project names, places, or organizations that match stay in the list.'},
    {id:'globe-pick',section:0,page:'home:projects',href:globe,frame:true,target:'.lab-globe-results button, .lab-project-overview, .lab-project-finder-launch button',
      completion:{kind:'visible',selector:'.lab-project-overview'},
      title:'Select a search result',
      task:'Click a project name in the results. You can also close the list, drag the globe, and click a marker.',
      result:'The globe turns toward the project and opens a small card with its name, region, and organization.'},
    {id:'globe-preview',section:0,page:'home:projects',href:globe,frame:true,target:'.lab-project-overview, .lab-project-finder-launch button',
      completion:{kind:'route'},
      title:'Open the project from the globe',
      task:'Click Project overview on the preview card. If there is no card open, use Find a project and click a result first.',
      result:state.choosing?'The project picker opens with your choice selected.':'The full briefing opens. The rest of the walkthrough keeps your original journey project selected.'},
    ...(state.choosing?([
      {id:'choose-cards',section:0,page:'choose',href:picker,target:'.jo-projects button[aria-pressed="true"], .jo-projects button',
        completion:{kind:'visible',selector:'.jo-projects button[aria-pressed="true"]'},
        title:'Select a project for this journey',
        task:'Click a project card to select it. Click the same card again to remove it. You can pick more than one.',
        result:'A check appears on each selected card and the count above the cards changes.'},
      {id:'choose',section:0,page:'choose',href:picker,target:'[data-walkthrough="save-projects"]:enabled, .jo-projects button',
        completion:{kind:'route'},
        title:'Save your selection',
        task:'If you selected several projects, use Guide me through to choose one for this tour. Click Start selected journeys.',
        result:'Your selections appear in My Journey. The focused project receives the work you save during this session.'},
    ] satisfies WalkthroughStep[]):[]),
    {id:'project',section:0,page:'project',href:briefing,target:'.pb-hero h1',
      nextLabel:'Done reading',
      title:'Read the project briefing',
      task:'Start with the title and summary beside the photo. Scroll a little to see the region, the organizations leading the work, and what the project protects.',
      result:'You can explain what the project does, where it happens, and who is involved.'},
    {id:'project-updates',section:0,page:'project',href:briefing,target:'.pb-timeline time, #project-updates h2',
      nextLabel:'Done reading',
      title:'Check the date of an update',
      task:'Read the date beside the first update, then the update itself. Some updates include a figure. Read the label underneath to see what the number measures.',
      result:'You can tell when the activity happened and whether a number describes a target or a reported result.'},
    {id:'project-reading',section:0,page:'project',href:briefing,target:'#project-reading h2',
      nextLabel:'Done reading',
      title:'Find the evidence behind the project',
      task:'Read Evidence and context to see what the available information tells you. Use the list icon near All projects to jump to Work on the ground or Sources.',
      result:'The briefing stays on the same page. Write down one question to take to Archive.'},
    {id:'archive-home',section:1,page:'home:archive',href:archiveHome,frame:true,target:'.lab-gallery-row button[data-category="species"]',
      completion:{kind:'visible',selector:'.lab-gallery-row button[aria-pressed="true"]'},
      title:'Choose an Archive category',
      task:'Click Find a species. A species is a type of living thing. Find a region shows places, and Find a tool shows equipment or methods.',
      result:'The ice blocks fill with entries in the category you chose.'},
    {id:'archive-ice',section:1,page:'home:archive',href:archiveHome,frame:true,target:'.lab-ice-name, .lab-gallery-row button[data-category="species"]',
      completion:{kind:'visible',selector:'.lab-ice-detail .lab-finder-overview-link'},
      title:'Open an ice block',
      task:'Click the name on one ice block. If there are no names yet, click Find a species first. Use Next entries beside the categories to see more.',
      result:'The selected block becomes a card with a short summary.'},
    {id:'archive-preview',section:1,page:'home:archive',href:archiveHome,frame:true,
      nextLabel:'Done reviewing',
      target:'.lab-ice-detail .lab-finder-overview-link, .lab-ice-name, .lab-gallery-row button',
      title:'Read the preview or see its location',
      task:'Read the short preview. If a right arrow appears, click it to see the map and use the left arrow to return. When you’re ready, click Done reviewing to open Archive.',
      result:'You can check an entry’s subject and location before opening its full record.'},
    {id:'archive',section:1,page:'archive',href:archive,target:'.ar-inline-search input',
      completion:{kind:'input',selector:'.ar-inline-search input'},
      title:'Search the full Archive',
      task:`Click Search entries. Try ${project?.id==='bay'?'“blue crab”':'the name of a species or region'}. If you get no results, erase the text or choose All entries.`,
      result:'The list updates while you type.'},
    {id:'archive-connections',section:1,page:'archive',href:archive,target:'.ar-segmented button:last-child',
      completion:{kind:'visible',selector:'.ar-segmented button:last-child[aria-pressed="true"]'},
      title:'See how records are related',
      task:'Clear your search, then click Connections beside Grid and Gallery. Each dot is an entry, and each line joins related entries.',
      result:'The graph gives you other subjects to look up. Click Grid whenever you want to return to cards.'},
    {id:'archive-destinations',section:1,page:'archive',href:archive,target:'.ar-nav-destinations',
      nextLabel:'Open sample record',
      title:'Find the other Archive views',
      task:'Look at the row above Entries. Map shows places. Marketplace shows example roles and field supplies. News collects conservation stories.',
      result:'These links are available whenever you return to Archive.'},
    {id:'evidence',section:1,page:'entry',href:entry,target:'#article-title',
      nextLabel:'Done reading',
      title:'Read one full record',
      task:'Read the title, image caption, and opening paragraph. Use the list icon to jump to a section. Look for the source and check which place or time period it covers.',
      result:'You can pick one fact for your project and say where that fact came from.'},
    {id:'archive-save',section:1,page:'entry',href:entry,target:'[data-walkthrough="archive-save"]',
      completion:{kind:'visible',selector:'[data-walkthrough="archive-save"][aria-pressed="true"]'},
      title:'Save the record for later',
      task:'Click Save to Archive near the title. If it already says Saved to Archive, leave it saved. Clicking it again removes the bookmark.',
      result:'You can find that record under Saved in Archive and in the project’s linked activity in My Journey when saved from this journey.'},
    {id:'workshop-home',section:2,page:'home:workshop',href:walkthroughHome('workshop',project?.id),frame:true,
      completion:{kind:'route'},
      target:'[data-walkthrough="home-workshop"]',title:'Open Workshop from the homepage',
      task:'Click the outlined Workshop button in the third homepage scene. A discipline is a broad subject you can study, such as Ecology or Graphics.',
      result:'Workshop opens with a course preview and a button to see all 12 disciplines.'},
    {id:'workshop',section:2,page:'workshop',href:workshop,target:'[data-walkthrough="workshop-skills"]',
      completion:{kind:'route'},
      title:'Open the list of disciplines',
      task:'Click View skills near the top of Workshop.',
      result:'You’ll see 12 cards. Each has the discipline’s name and a bar showing how much of its training you’ve completed.'},
    {id:'skill',section:2,page:'skills',href:directory,target:'#discipline-'+suggestion,
      completion:{kind:'route'},
      title:'Choose one discipline',
      task:`Click ${suggestion==='ecology'?'Ecology':'Community'} to try a skill that fits this project. You can pick a different card if its subject is more useful to you.`,
      result:'The card opens a skill tree. Its branches group related topics.'},
    {id:'tree',section:2,page:'tree',href:tree,target:(area?'.wt-branch-layout a[href*="area='+area+'"], ':'')+'.wt-branch-layout a',
      completion:{kind:'route'},
      title:'Choose a topic from the tree',
      task:'Click a topic on a branch to open its lessons. To see how all topics fit together, use Open classroom at the bottom of the tree.',
      result:'A topic opens a classroom module, which is a group of lessons on that topic.'},
    {id:'classroom',section:2,page:'classroom',href:classroom,target:'.wc-unit[aria-current="step"], .wc-discipline-nav-header, .wc-mobile-curriculum, .wc-open-curriculum, .wc-header h1',
      completion:{kind:'signal',task:'classroom'},
      title:'Open a lesson',
      task:'Find the curriculum, which is the list of lessons. On a small screen, click Course content to open it. Click a lesson title to read that lesson.',
      result:'The lesson content changes. The curriculum stays available so you can return to an earlier lesson.'},
    {id:'workshop-example',section:2,page:'classroom',href:classroom,target:'.wc-player, .wc-discipline-nav-header',
      nextLabel:'Done practicing',
      title:'Try the lesson on your project',
      task:'Use the lesson’s example to see the steps in order. For a practice exercise, try applying one step to the project you chose. Keep any made-up practice data separate from your real observations.',
      result:'You have something specific to write down in your notes.'},
    {id:'workshop-complete',section:2,page:'classroom',href:classroom,target:'.wc-check, .wc-mobile-curriculum, .wc-discipline-nav-header',
      completion:{kind:'signal',task:'workshop-complete'},
      title:'Record a lesson when you finish it',
      task:'Read the lesson and try its worked example. When you’re done, click the small check button beside that lesson. You can leave it unchecked to come back later.',
      result:'The check is saved and the skill progress bar updates.'},
    {id:'practice',section:2,page:'classroom',href:classroom,target:'#wc-tab-notes, .wc-discipline-nav-header',
      completion:{kind:'visible',selector:'#wc-panel-notes:not([hidden]) textarea'},
      title:'Open your lesson notes',
      task:'Click Notes in the course details below the lesson. If you’re on the course overview, open a lesson first.',
      result:'A Practice notes field opens. Your notes are saved to your profile on this device.'},
    {id:'practice-save',section:2,page:'classroom',href:classroom,target:'.wc-notes textarea, #wc-tab-notes, .wc-discipline-nav-header',
      completion:{kind:'signal',task:'practice-save'},
      title:'Write and save one practice note',
      task:'Type what you tried and one thing you would change. Click Save notes under the box when you’re done.',
      result:'You can reopen the notes later. A finding or unfinished question is a good starting point for Network.'},
    {id:'network-home',section:3,page:'home:network',href:networkHome,frame:true,target:'.lab-expedition-hud nav button[aria-label="Show Post"]',
      completion:{kind:'click',selector:'.lab-expedition-hud nav button[aria-label="Show Post"]'},
      title:'Choose a Network activity',
      task:'Click Post to select the update composer. Share and Collaborate open other activities.',
      result:'The Network button will open the activity you selected.'},
    {id:'network-open',section:3,page:'home:network',href:networkHome,frame:true,target:'.lab-expedition-hud .lab-scene-action',
      completion:{kind:'route'},
      title:'Open Network from the homepage',
      task:'Click Network beneath Get Connected.',
      result:'Network opens with a post composer ready to use.'},
    {id:'network',section:3,page:'network',href:network,target:'#network-composer, .sn-feed-tabs',
      completion:{kind:'input',selector:'#network-composer'},
      title:'Write a short post',
      task:'Click the box that says “What’s happening in your world?” Start with your project name and one sentence about what you learned.',
      result:'The text stays in the composer while you edit it.'},
    {id:'network-media',section:3,page:'network',href:network,target:'button[aria-label="Add photos"], .sn-composer-tools',
      completion:{kind:'input',selector:'.sn-composer textarea:not(#network-composer), .sn-composer input',valid:mediaReady},
      nextLabel:'Skip attachment',
      title:'Attach a photo or demo if you have one',
      task:'Under the text box, click Add photos or Add video. Paste a direct link to media you can share, and write a short description of what it shows.',
      result:'The post uses the image or video at its existing address. You can skip this step for a text-only post.'},
    {id:'network-post',section:3,page:'network',href:network,target:'.sn-composer button[type="submit"], #network-composer, .sn-feed-tabs',
      completion:{kind:'signal',task:'network-post'},
      nextLabel:'Skip posting',
      title:'Save your post if you want to keep it',
      task:'Read your text once. Remove any personal details or sensitive locations. Click Post locally if you want to save it in Labyrinth on this device.',
      result:'The post appears in your local feed.'},
    {id:'communities',section:3,page:'network',href:network,target:'.sn-feed-tabs button:last-child',
      completion:{kind:'visible',selector:'.sn-communities button'},
      title:'Open Communities',
      task:'Find For you and Following near the top of Network. Click Communities in that same row.',
      result:'The feed changes to show example conversations organized by topic.'},
    {id:'community-topic',section:3,page:'network',href:network,target:'.sn-communities button, .sn-feed-tabs button:last-child',
      completion:{kind:'click',selector:'.sn-communities button'},
      title:'Pick a discussion topic',
      task:'Click Fieldwork or another topic that fits your question. If the topics are hidden, click Communities first.',
      result:'You can return to the topic to read its example discussions.'},
    {id:'collaborate',section:3,page:'collaborate',href:collaborate,target:'.sn-messages select',
      completion:{kind:'change',selector:'.sn-messages select'},
      title:'Choose an example recipient',
      task:'Click the Draft for menu and choose an example recipient. Start with the person or organization closest to the question you want to ask.',
      result:'The message box shows the draft for that recipient.'},
    {id:'collaborate-write',section:3,page:'collaborate',href:collaborate,target:'[data-walkthrough="network-draft"]',
      completion:{kind:'input',selector:'[data-walkthrough="network-draft"]'},
      title:'Write a specific question',
      task:'Click Message draft. In the first sentence, name your project. In the second, share a finding or ask one question about the work.',
      result:'You have a short draft you can review before saving.'},
    {id:'collaborate-save',section:3,page:'collaborate',href:collaborate,target:'.sn-messages .sn-primary',
      completion:{kind:'signal',task:'collaborate-save'},
      nextLabel:'Skip saving',
      title:'Save your draft',
      task:'Click Save draft below the message box if you want to keep the text.',
      result:'Labyrinth saves the draft on this device. No message is sent.'},
    {id:'review',section:3,page:'progress',href:progress,target:'.jd-track',
      completion:{kind:'click',selector:'.jd-track button'},
      title:'Find everything in My Journey',
      task:'Click one of the stages on your journey card to review what you saved or completed. Opening a stage finishes the walkthrough.',
      result:'My Journey brings your project, saved Archive entries, Workshop progress, and Network activity together.'},
  ];
}
