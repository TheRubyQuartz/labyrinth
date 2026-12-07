export type SkillArea = {id: string; name: string; practice: string};
type SkillBranch = {name: string; areas: SkillArea[]};

function branch(name: string, entries: [string, string][]): SkillBranch {
  return {
    name,
    areas: entries.map(([title, practice]) => ({
      id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, ''),
      name: title,
      practice,
    })),
  };
}

export const skillAreas: Record<string, [SkillBranch, SkillBranch]> = {
  infrastructure: [
    branch('Construction', [
      ['Site planning', 'Sketch access, terrain, drainage, and circulation for a small field station.'],
      ['Drafting', 'Draw a plan and section with dimensions and a scale.'],
      ['Construction materials', 'Compare two materials for a wet, exposed site.'],
      ['Buildings, bridges & civil works', 'Label the major components and load paths of a simple structure.'],
    ]),
    branch('Electronics', [
      ['Circuits', 'Draw a low-voltage indicator circuit and identify its components.'],
      ['Sensors', 'Compare two sensors for a measurement and note their limits.'],
      ['Device repair', 'Write a fault-isolation checklist for a disconnected field logger.'],
      ['Software', 'Define inputs, outputs, and an error case for the observation app.'],
      ['Networking', 'Map how a field station transmits observations to a workspace.'],
      ['Cloud systems', 'Diagram private data storage and the path to a public summary.'],
    ]),
  ],
  transport: [
    branch('Vehicles', [
      ['Cars', 'Compare vehicle requirements for paved and rough access routes.'],
      ['Boats', 'Sketch a small research boat and label its deck layout.'],
      ['Aircraft', 'Compare two aircraft designs for a mapping mission.'],
      ['Vehicle maintenance', 'Write a model-specific inspection checklist from a service manual.'],
    ]),
    branch('Manufacturing', [
      ['Materials', 'Compare weight, corrosion resistance, and repairability for a bracket.'],
      ['CAD', 'Model a dimensioned equipment mount.'],
      ['3D printing', 'Choose orientation and supports for a prototype.'],
      ['Machining', 'Identify the surfaces and tolerances needed on a machined part.'],
      ['Robotics', 'Diagram the sensors and actuators of a survey rover.'],
      ['Automation', 'Map the steps and quality checks for a repeated assembly task.'],
    ]),
  ],
  graphics: [
    branch('Information', [
      ['Research', 'Write a question and list two sources that could help answer it.'],
      ['Databases', 'Design a table for observation dates, sites, and measurements.'],
      ['Statistics', 'Compare a median and a mean using one small sample.'],
      ['Data visualization', 'Chart two surveys with labeled dates, units, and counts.'],
      ['Machine learning', 'Define a training example, test set, and success measure for a classification task.'],
    ]),
    branch('Photography', [
      ['Camera work', 'Compare two framings that show an animal in its habitat.'],
      ['Lighting', 'Photograph the same subject under two lighting conditions.'],
      ['Wildlife photography', 'Plan an observation shot from a distance that respects the subject.'],
      ['Sports photography', 'Plan camera positions that show movement without obstructing play.'],
      ['Live performance photography', 'Write a shot list for a performance with changing light.'],
      ['Photo editing', 'Make a readable crop while preserving details needed as evidence.'],
    ]),
  ],
  community: [
    branch('Society', [
      ['Cultural history', 'Compare two accounts of how a place has been used over time.'],
      ['Civic life', 'Map the roles of residents, organizers, and public agencies.'],
      ['Public policy', 'Read a local policy and identify who implements and reviews it.'],
    ]),
    branch('Commerce', [
      ['Entrepreneurship', 'Describe a service and interview a potential user about the need.'],
      ['Finance', 'List the major costs and revenue assumptions in a sample budget.'],
      ['Supply chains', 'Trace one item from materials and manufacturing to use and disposal.'],
      ['Marketing', 'Write two messages for audiences with different interests.'],
    ]),
  ],
  health: [
    branch('Medicine', [
      ['Anatomy', 'Label the main structures in a reference diagram.'],
      ['Disease prevention', 'Summarize a public-health source and identify its intended audience.'],
      ['Emergency care', 'Locate a recognized first-aid course and review its training objectives.'],
      ['Rehabilitation', 'Explain the role of follow-up and reassessment in a published rehabilitation plan.'],
    ]),
    branch('Cuisine', [
      ['Food safety', 'Make an ingredient and allergen sheet for a sample menu.'],
      ['Growing ingredients', 'Trace season, growing conditions, and harvest for one ingredient.'],
      ['Cooking', 'Document a recipe’s sequence and compare two preparations.'],
      ['Preservation', 'Compare the equipment and storage requirements of two preservation methods.'],
      ['Fermentation', 'Compare the purpose and ingredients of two traditional fermented foods.'],
    ]),
  ],
  athletics: [
    branch('Fitness', [
      ['Biomechanics', 'Annotate the joint positions in a short movement clip.'],
      ['Mobility', 'Describe how two assessments observe range of motion.'],
      ['Strength training', 'Compare the stated training goals of two example programs.'],
      ['Recovery', 'Summarize a reputable sports-science source on training and recovery.'],
      ['Coaching', 'Write two clear cues for a beginner practicing a movement.'],
    ]),
    branch('Combat', [
      ['Martial arts', 'Compare the history, etiquette, and training goals of two martial arts.'],
      ['Competition rules', 'Summarize the format and scoring rules of one sanctioned event.'],
      ['Judging', 'Apply a published rubric to two sample performances.'],
      ['Stage choreography', 'Storyboard a non-contact scene with performer marks and camera angles.'],
    ]),
  ],
  modeling: [
    branch('Games', [
      ['Tabletop strategy', 'Compare two choices in a tabletop encounter and explain the tradeoffs.'],
      ['Role-playing', 'Write a short encounter with several ways to resolve it.'],
      ['Playtesting', 'Plan a playtest around one question and a behavior you can observe.'],
      ['Esports', 'Review a replay and identify one team coordination decision.'],
    ]),
    branch('Sculpting', [
      ['Creatures & props', 'Block out a subject from two reference views.'],
      ['Clay sculpting', 'Make a small study that captures the subject’s proportions.'],
      ['Digital sculpting', 'Refine a silhouette before adding surface details.'],
      ['Textures', 'Compare two surface treatments under the same lighting.'],
      ['3D printing', 'Check a prop model for wall thickness and orientation.'],
    ]),
  ],
  art: [
    branch('Animation', [
      ['Illustration', 'Sketch a subject in three poses from reference.'],
      ['Storyboards', 'Plan a six-panel scene with a clear beginning and outcome.'],
      ['Character movement', 'Block out the key poses of a walk or turn.'],
      ['Stop motion', 'Photograph a short movement sequence with consistent framing.'],
    ]),
    branch('Fashion', [
      ['Textiles', 'Compare drape, stretch, and care requirements for two fabrics.'],
      ['Garment sketching', 'Draw front and back views of a garment.'],
      ['Patternmaking', 'Draft a simple pattern and label seams and grain lines.'],
      ['Costumes', 'Design a costume that reads clearly from the audience’s position.'],
      ['Digital clothing', 'Fit a garment model and inspect how it moves with a character.'],
    ]),
  ],
  ecology: [
    branch('Nature', [
      ['Terrain mapping', 'Compare a contour map with a shaded relief view.'],
      ['GIS', 'Plot observation sites and document the map’s coordinate system.'],
      ['Weather', 'Read a public weather record and note its location and time.'],
      ['Hydrology', 'Trace a watershed and mark likely paths for surface water.'],
      ['Habitat conservation', 'Compare two habitat indicators and describe what each measures.'],
    ]),
    branch('Simulation', [
      ['Systems design', 'Draw a diagram of variables and feedback in a habitat model.'],
      ['Numerical models', 'Compare two runs with one changed assumption.'],
      ['Real-time physics', 'Prototype a simple environmental interaction and test its response.'],
    ]),
  ],
  emergencies: [
    branch('Survival', [
      ['Hazard awareness', 'Identify hazards and decision points on a fictional route.'],
      ['Outdoor navigation', 'Compare two routes on a map and mark reliable checkpoints.'],
      ['Shelter', 'Compare the intended conditions and limitations for two shelter designs.'],
    ]),
    branch('Extremes', [
      ['Disaster preparedness', 'Draft a communication plan using an official preparedness guide.'],
      ['Mountain safety', 'Review an official mountain forecast and summarize its scope.'],
      ['Open-water safety', 'Compare the safety guidance for two supervised water activities.'],
      ['Search and rescue', 'Diagram the roles in a fictional rescue coordination exercise.'],
    ]),
  ],
  production: [
    branch('Film', [
      ['Directing', 'Write notes that identify each scene’s intent and action.'],
      ['Cinematography', 'Plan three camera angles for a short scene.'],
      ['Editing', 'Make two cuts of the same footage and compare pacing.'],
      ['Compositing', 'Combine foreground and background elements with consistent lighting.'],
      ['Color grading', 'Match two shots while keeping the subject’s colors readable.'],
    ]),
    branch('Theatrics', [
      ['Stagecraft', 'Draw a stage plan showing entrances, sight lines, and crew access.'],
      ['Set & prop design', 'Sketch a set piece and specify how it is handled.'],
      ['Lighting', 'Write cues for a scene with two distinct moods.'],
      ['Practical effects', 'Storyboard a low-risk practical effect and identify where it needs supervision.'],
      ['Live performance management', 'Build a cue sheet that assigns responsibilities and timing.'],
    ]),
  ],
  composition: [
    branch('Music', [
      ['Instrumental performance', 'Record a short phrase and note changes in timing and dynamics.'],
      ['Vocal performance', 'Record two readings of a vocal phrase and compare phrasing.'],
      ['Songwriting', 'Draft a verse and chorus that develop one theme.'],
      ['Recording', 'Compare two microphone positions and document the setup.'],
      ['Sound design', 'Create two sound cues for distinct actions.'],
      ['Mixing', 'Balance narration, music, and ambient sound in a short excerpt.'],
    ]),
    branch('Literature', [
      ['Folklore', 'Compare two documented versions of a tale and credit their sources.'],
      ['Poetry', 'Write two versions of a poem using different rhythms.'],
      ['Narrative writing', 'Write a short scene in which one choice changes the outcome.'],
      ['Scripts', 'Convert a prose scene into action and dialogue.'],
      ['Publishing', 'Prepare a short piece for publication with citations and permissions.'],
    ]),
  ],
};

export function areaKey(discipline: string, area: string) {
  return `${discipline}:${area}`;
}

export function disciplineProgress(discipline: string, completed: string[]) {
  const areas = skillAreas[discipline]?.flatMap(group => group.areas) ?? [];
  return {
    total: areas.length,
    done: areas.filter(area => completed.includes(areaKey(discipline, area.id))).length,
  };
}
