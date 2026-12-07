import portfolioSkills from '../public/reference/igloo-complete/labyrinth-skills.json' with {type:'json'};

export const defaultSkill = 'infrastructure';
type PortfolioSkill = typeof portfolioSkills[number];

type Exercise = {
  prompt: string;
  options: string[];
  correct: number;
  feedback: string;
  application: string;
};

export type SkillNode = PortfolioSkill & Exercise;

const exercises: Record<string, Exercise> = {
  infrastructure: {
    prompt: 'What should you document before installing a monitoring station beside a public trail?',
    options: ['The enclosure color only.', 'Its dimensions, access, power, and expected weather exposure.', 'A final installation date before reviewing the site.'],
    correct: 1,
    feedback: 'A site drawing and equipment requirements give reviewers something specific to check before installation.',
    application: 'Sketch a monitoring station and label access, power, sensor placement, and weather protection.',
  },
  transport: {
    prompt: 'What information makes a replacement bracket usable in different workshops?',
    options: ['A dimensioned drawing with material, tolerances, and mounting constraints.', 'A render with no scale.', 'A material name without the dimensions.'],
    correct: 0,
    feedback: 'A shared drawing defines which dimensions and materials the second workshop needs to match.',
    application: 'Draft a removable field-equipment mount and identify one constraint to test on a prototype.',
  },
  graphics: {
    prompt: 'Which caption lets a reader check a comparison between two habitat surveys?',
    options: ['An unlabelled trend line with a striking color.', 'A claim that the bigger number proves recovery.', 'The dates, sites, units, and coverage for both observations.'],
    correct: 2,
    feedback: 'Dates, sites, units, and coverage tell readers which comparisons the evidence supports.',
    application: 'Build a simple chart or annotated photograph and write a caption with its source, date, and limitations.',
  },
  community: {
    prompt: 'Who should be consulted before choosing a location for a community conservation activity?',
    options: ['People who use or manage the place, along with the organizers and relevant authorities.', 'Only the organization funding the activity.', 'Only people who have already approved the idea.'],
    correct: 0,
    feedback: 'Residents, managers, and organizers can identify different needs, responsibilities, and constraints.',
    application: 'Map who a proposed activity affects and draft a question for two groups with different roles.',
  },
  health: {
    prompt: 'Which document would help a team review its food plan for a public event?',
    options: ['A list of recipe names only.', 'An ingredient list with allergen information and a plan for handling and storage.', 'A table of costs with no ingredient information.'],
    correct: 1,
    feedback: 'Recording ingredients, allergens, and handling plans gives organizers concrete information to review.',
    application: 'Prepare an ingredient and allergen sheet for a sample event menu.',
  },
  athletics: {
    prompt: 'How can judges apply a competition standard consistently?',
    options: ['Change the scoring criteria halfway through the event.', 'Score each competitor by reputation.', 'Publish the criteria and compare sample scores before the event.'],
    correct: 2,
    feedback: 'Reviewing the same examples gives judges a chance to resolve differences before scoring starts.',
    application: 'Create a short scoring rubric and use it to review two fictional performance clips.',
  },
  modeling: {
    prompt: 'What should you check before adding fine detail to a creature model?',
    options: ['Whether the silhouette and proportions match the chosen references.', 'Only the surface texture resolution.', 'Whether the scene background is decorative enough.'],
    correct: 0,
    feedback: 'Checking primary forms early makes it easier to correct a model before detailed work starts.',
    application: 'Block out a species or habitat prop, then compare two views against annotated references.',
  },
  art: {
    prompt: 'What can you test with a low-detail storyboard before animating a finished scene?',
    options: ['Only the final color grading.', 'Whether the key actions and their order are clear.', 'The availability of every costume material.'],
    correct: 1,
    feedback: 'A storyboard makes it possible to check the action and timing before committing to finished art.',
    application: 'Storyboard a short habitat change or field observation using six frames.',
  },
  ecology: {
    prompt: 'How can you compare two changes in a habitat model?',
    options: ['Change every input at once.', 'Use an illustration as proof of a field outcome.', 'Keep a common baseline and vary one assumption per run.'],
    correct: 2,
    feedback: 'Using the same baseline isolates a modeled change. Field evidence is still needed to evaluate the real site.',
    application: 'Compare two simulation runs and name one field observation that could test an assumption.',
  },
  emergencies: {
    prompt: 'Which information makes an outdoor exercise plan easier for organizers to review?',
    options: ['The route, expected conditions, check-in plan, and the person responsible for decisions.', 'The destination only.', 'An unlabelled route with no timing or contact information.'],
    correct: 0,
    feedback: 'Named responsibilities and check-in points make the plan easier to review and communicate.',
    application: 'Draft a route card and a check-in plan for a fictional field team.',
  },
  production: {
    prompt: 'Which plan helps a crew capture usable footage of a field demonstration?',
    options: ['A shot list, recording permissions, and a sound check.', 'A color grade decided before footage is recorded.', 'A script with no plan for filming or recording sound.'],
    correct: 0,
    feedback: 'A short production plan covers what to record, what can be recorded, and whether viewers can hear it.',
    application: 'Make a five-shot plan for a demonstration and include one shot that documents the evidence.',
  },
  composition: {
    prompt: 'Which note helps another editor reuse a field recording responsibly?',
    options: ['Only the file size.', 'Its source, recording context, and permissions.', 'A description of a different recording.'],
    correct: 1,
    feedback: 'Context and permissions let the next person decide when and how a recording can be used.',
    application: 'Write a short narration and cue sheet for an archive story, with credit notes for each sound.',
  },
};

export const skillNodes: SkillNode[] = portfolioSkills.map(skill => ({...skill, ...exercises[skill.id]}));

export function workshopCourseHref(discipline: string, area?: string, project?: string | null) {
  const params = new URLSearchParams({view:'workshop',lesson:discipline,stage:'classroom'});
  if (area) params.set('area',area);
  if (project) params.set('journey',project);
  return '?' + params.toString();
}

export function workshopBackDestination(discipline:string, project?:string) {
  const current=new URL(location.href);
  if (document.referrer) {
    const previous=new URL(document.referrer);
    if (previous.origin===current.origin && previous.pathname===current.pathname
      && previous.search!==current.search) {
      return {href:previous.search+previous.hash || './', useHistory:history.length>1};
    }
  }
  const tree=new URLSearchParams({view:'workshop',stage:'tree',lesson:discipline});
  if (project) tree.set('journey',project);
  return {href:'?'+tree.toString(), useHistory:false};
}
