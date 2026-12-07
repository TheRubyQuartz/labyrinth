import {records as monitoredRecords} from './chesapeake-data';
import {withArchiveReferences} from './archive-reference-catalog';
import {decodeWorkspace, organizations, storageKey} from './conservation-workspace';
import {projectNetworkHref, projects, projectWorkshopHref, type JourneyProfile, type Project} from './conservation-journey-data';
import {archiveKey, developingKey, networkKey, profileStorage, readJourneyActivity, readProfileJson, skillsKey, stringList, trainingKey} from './journey-profile-storage';
import {parseNetwork, people} from './network-model';
import {disciplineProgress} from './workshop-skill-areas';
import {skillNodes} from './workshop-skills';

export const organizationsKey = 'labyrinth-saved-organizations-v1';

export function progressHref(project?: string) {
  return '?view=progress' + (project ? '&project=' + encodeURIComponent(project) : '');
}

export function profileProjects(profile: JourneyProfile) {
  const ids = new Set([...profile.interests, ...Object.keys(profile.records), ...Object.keys(readJourneyActivity())]);
  return projects.filter(project => ids.has(project.id));
}

function getStored(key: string) {
  try { return profileStorage.getItem(key); }
  catch { return null; }
}

const records=withArchiveReferences(monitoredRecords);

const samplePosts: Record<string, string> = {
  'sample-archive': 'Regional crab survey',
  'sample-field': 'Field notebook',
  'sample-workshop': 'Workshop scenario',
};

export function getJourneySummary(profile: JourneyProfile, project?: Project) {
  const related = project ? readJourneyActivity()[project.id] ?? {} : {};
  const take = (list: string[], group: string[]) => project ? list.filter(id => group.includes(id)) : list;
  const saved = stringList(readProfileJson(archiveKey));
  const selectedEntries = take(saved, stringList(related.archive));
  const entries = selectedEntries.map(id => {
    const entry = records.find(item => item.id === id);
    return {id, name: entry?.name ?? id, entry, href: '?entry=' + encodeURIComponent(id) + (project ? '&journey=' + encodeURIComponent(project.id) : '')};
  });

  const completed = take(stringList(readProfileJson(skillsKey)), stringList(related.skills));
  const developing = take(stringList(readProfileJson(developingKey)), stringList(related.developing));
  const training = readProfileJson(trainingKey) as {completed?: unknown} | null;
  const classrooms = project?stringList(related.training):[...new Set([
    ...stringList(training?.completed),...Object.values(readJourneyActivity()).flatMap(item=>stringList(item.training)),
  ])];
  const skills = skillNodes.flatMap(skill => {
    const {done, total} = disciplineProgress(skill.id, completed);
    if (!developing.includes(skill.id) && !classrooms.includes(skill.id) && !done) return [];
    return [{...skill, done, total, classroom: classrooms.includes(skill.id),
      href: '?view=workshop&lesson=' + skill.id + (project ? '&journey=' + encodeURIComponent(project.id) : '')}];
  });

  const network = parseNetwork(getStored(networkKey));
  const ids = take(network.following, stringList(related.following));
  const followed = people.filter(person => ids.includes(person.id));
  const savedOrgs = take(stringList(readProfileJson(organizationsKey)), stringList(related.organizations));
  const orgs = organizations.filter(organization => savedOrgs.includes(organization.name));
  const postIds = take(network.posts.map(post => post.id), stringList(related.posts));
  const posts = network.posts.filter(post => postIds.includes(post.id));
  const replyIds=take(network.replies.map(reply=>reply.id),stringList(related.replies));
  const replies=network.replies.filter(reply=>replyIds.includes(reply.id));
  const savedPosts=take(network.bookmarks,stringList(related.bookmarks))
    .map(id=>({id,name:network.posts.find(post=>post.id===id)?.text || samplePosts[id] || 'Saved Network post'}));
  const likedPosts=take(network.likes,stringList(related.likes))
    .map(id=>({id,name:network.posts.find(post=>post.id===id)?.text || samplePosts[id] || 'Liked Network post'}));
  const reposts = take(network.reposts, stringList(related.shared))
    .map(id => ({id, name: network.posts.find(post => post.id === id)?.text || samplePosts[id] || 'Network post'}));
  const workspace = decodeWorkspace(getStored(storageKey));
  const workIds = take(workspace.projects.map(item => item.id), stringList(related.work));
  const work = workspace.projects.filter(item => workIds.includes(item.id));
  const guided = project ? profile.records[project.id] ?? {} : {};
  const chosen = profileProjects(profile);
  const projectsStarted = project ? chosen.filter(item => item.id === project.id) : chosen;
  const milestones = project ? [guided] : Object.values(profile.records);
  const readings = milestones.filter(record => record.learned).length;
  const practices = milestones.filter(record => record.practiceDone).length;
  const briefs = milestones.filter(record => record.briefSaved || record.contacted).length;
  const feedHref = '?view=social' + (project ? '&journey=' + encodeURIComponent(project.id) : '');
  const collaborationHref = project ? projectNetworkHref(project.id) : '?view=social&tab=collaborate#network-feed';

  const networkCount = posts.length + reposts.length + followed.length + orgs.length + work.length + replies.length + savedPosts.length + likedPosts.length;
  const steps = [
    {label: 'Projects', href: project ? '?view=projects&project=' + project.id : '?view=projects',
      done: !!projectsStarted.length, count: projectsStarted.length, status: project ? (projectsStarted.length ? 'Selected' : 'Available') : projectsStarted.length + ' chosen'},
    {label: 'Archive', href: '?view=archive'+(project?'&journey='+encodeURIComponent(project.id):''),
      done: !!readings, count: entries.length, status: readings ? readings + (readings === 1 ? ' reading recorded' : ' readings recorded') : entries.length + ' saved'},
    {label: 'Workshop', href: project ? projectWorkshopHref(project.id) : '?view=workshop',
      done: !!(practices || completed.length || classrooms.length), count: skills.length, status: practices ? practices + (practices === 1 ? ' practice recorded' : ' practices recorded') : skills.length + (skills.length === 1 ? ' skill developing' : ' skills developing')},
    {label: 'Network', href: collaborationHref, done: !!(networkCount || briefs),
      count: networkCount, status: briefs ? briefs + (briefs === 1 ? ' brief recorded' : ' briefs recorded') : networkCount + (networkCount === 1 ? ' activity' : ' activities')},
  ];
  return {steps, projectsStarted, entries, skills, followed, orgs, posts, reposts, work, replies, savedPosts, likedPosts, guided, feedHref, collaborationHref};
}
