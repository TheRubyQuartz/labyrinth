type ProjectOverview = {
  focus: string;
  question: string;
  reading: string;
  involvement: {label: string; href: string; detail: string};
};

export const projectOverviews: Record<string, ProjectOverview> = {
  bay: {
    focus: 'Living shorelines connect the water and the land. Underwater grasses offer cover for juvenile crabs, while oyster reefs add structure to the Bay. Long-running surveys help show where habitats are changing.',
    reading: 'The Chesapeake Bay Program coordinates regional restoration. Its species assessments and habitat surveys work at different scales, so use each record’s date and coverage when comparing it with a site.',
    question: 'Compare the blue crab assessment with a nearby underwater grass survey. What can each dataset tell you about a shoreline, and what would you need to measure on site?',
    involvement: {
      label: 'Find Chesapeake volunteer opportunities',
      href: 'https://www.cbf.org/programs/volunteer/',
      detail: 'The Chesapeake Bay Foundation describes options such as tree planting, oyster restoration and clean-water stewardship. Choose a watershed and an activity you can support. Use Network to prepare a note with your availability, a question about training, and the observations you can contribute.',
    },
  },
  'amazon-reforestation': {
    focus: 'Conservation International’s restoration work focuses on recovering degraded forest. Natural regeneration and active planting call for different decisions about how to start and what to monitor.',
    reading: 'One approach described by the project is muvuca, a mixture of native seeds sown together. Comparing establishment and species diversity across sites would help distinguish the outcomes of different approaches.',
    question: 'What observations would tell you that young forest is establishing and diversifying after planting or natural regeneration?',
    involvement: {
      label: 'Visit the reforestation project',
      href: 'https://www.conservation.org/projects/amazon-reforestation',
      detail: 'Pick one restoration approach from the project overview and use the Workshop to draft a simple monitoring plan.',
    },
  },
  amazon: {
    focus: 'ARPA supports protected areas in the Brazilian Amazon. Existing forest protection depends on how protected areas are managed and on the people involved in stewardship.',
    reading: 'WWF describes ARPA as a protected-areas initiative. The amount of land designated for protection and what happens on that land are separate indicators.',
    question: 'What evidence would help you distinguish an area’s legal protection from the effectiveness of its management?',
    involvement: {
      label: 'Browse WWF advocacy actions',
      href: 'https://www.worldwildlife.org/support/advocacy/',
      detail: 'WWF offers public advocacy campaigns. Prepare a short note in Network that distinguishes protection from reforestation and names the outcome you want an advocacy effort to support.',
    },
  },
  rhino: {
    focus: 'Save the Rhino Trust works with community trackers and local partners in northwestern Namibia. Their field knowledge helps monitor rhinos and supports conservation on communal land.',
    reading: 'The Trust describes community trackers working on foot in unfenced communal landscapes. A review of the program can focus on their role and the communities’ stewardship without sharing precise animal locations.',
    question: 'How could a public briefing show the value of community tracking without revealing animal locations?',
    involvement: {
      label: 'Explore the Trust’s support options',
      href: 'https://www.savetherhinotrust.org/get-involved.html',
      detail: 'The Trust publishes support options, including its guardianship program. Start by preparing an awareness brief, crediting the people who lead the work and leaving sensitive locations out.',
    },
  },
  elephants: {
    focus: 'Save the Elephants combines research with coexistence work. Understanding how elephants move can help explain where communities and wildlife encounter one another.',
    reading: 'The annual report is a starting point for identifying a coexistence activity. Separate the activity reported from evidence that it changed outcomes for people or wildlife.',
    question: 'Choose a coexistence measure from the annual report. What outcome would matter to nearby communities as well as elephants?',
    involvement: {
      label: 'See ways to help Save the Elephants',
      href: 'https://savetheelephants.org/help-save-elephants/',
      detail: 'Summarize one finding from the annual report and write a follow-up question about what the program measures. Share the brief with your project group in Network.',
    },
  },
  reef: {
    focus: 'The Reef Restoration and Adaptation Program investigates ways to help reefs recover and adapt. Its engagement work includes Traditional Owners and other stakeholders.',
    reading: 'The program distinguishes its initial research phase from testing interventions through pilot deployments. A pilot can assess field performance and feasibility before anyone draws conclusions about larger deployments.',
    question: 'Compare two proposed interventions. What outcome would you measure, and what uncertainty should a reader keep in view?',
    involvement: {
      label: 'Read the reef engagement pathways',
      href: 'https://gbrrestoration.org/program/engagement/',
      detail: 'Prepare a question about an intervention and the evidence that a pilot is meant to collect. Include how Traditional Owners and stakeholders are involved when summarizing the program.',
    },
  },
  'great-green-wall': {
    focus: 'The African Union initiative addresses land degradation across the Sahel and Sahara. Different landscapes and livelihoods call for different approaches to restoration.',
    reading: 'The initiative spans multiple countries and includes land restoration and resilient livelihoods. A useful comparison names a specific landscape, intervention and indicator.',
    question: 'Pick one participating country or landscape. Which indicator would capture progress there without treating the whole initiative as one site?',
    involvement: {
      label: 'Explore the African Union initiative',
      href: 'https://www.au.int/en/ggwi',
      detail: 'Use the official initiative to find a relevant country or regional program, then prepare a question about its priorities.',
    },
  },
  borneo: {
    focus: 'Borneo Nature Foundation works on restoring forest in peat-swamp landscapes. Rewetting drained peat and helping trees establish address different parts of the same problem.',
    reading: 'The foundation describes both rewetting peat and reforesting damaged areas with communities. Water levels can help assess rewetting, while seedling survival answers a different question about tree establishment.',
    question: 'How would you track changes in water conditions and tree establishment separately?',
    involvement: {
      label: 'See Borneo Nature Foundation partnership options',
      href: 'https://borneonaturefoundation.org/partner-with-us/',
      detail: 'The foundation publishes partnership options. In Network, prepare a contribution brief that names your relevant skill and asks which indicators or communication materials the team would find useful.',
    },
  },
  galapagos: {
    focus: 'Iniciativa Galápagos focuses on restoring island ecosystems and native species. A project involving one species can also change the habitat relationships around it.',
    reading: 'The initiative links work on native species with restoration of island ecosystems. Compare the evidence for the species itself with observations that indicate a habitat response.',
    question: 'Choose one restoration activity. What would you observe over time to find out whether it helped the wider ecosystem?',
    involvement: {
      label: 'Contact Galápagos Conservancy',
      href: 'https://www.galapagos.org/contact-us/',
      detail: 'Choose a restoration activity and prepare a question that names the species or ecosystem involved. Add it to a project discussion or draft an outreach brief in Network.',
    },
  },
};
