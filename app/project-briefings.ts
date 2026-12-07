export type ProjectUpdate={
  date:string; title:string; summary:string; source:string; publisher:string;
  measure?:{value:string;label:string;note:string;fraction?:number};
};
type Briefing={
  subject:string;
  methods:{title:string;body:string}[];
  evidence:string;
  records?:{id:string;title:string;reason:string}[];
  updates:ProjectUpdate[];
};

export const projectBriefings:Record<string,Briefing>={
  bay:{
    subject:'Underwater grasses, oyster reefs, and blue crab',
    methods:[
      {title:'Map underwater grasses',body:'Aerial surveys map the area covered by submerged grasses. Observations from the water help distinguish plant species and clarify what survey crews can see from above.'},
      {title:'Restore oyster reefs',body:'Restoration partners rebuild reef habitat in selected tributaries. Oyster density and reef structure help show whether the habitat is establishing after restoration.'},
      {title:'Assess blue crab populations',body:'The winter dredge survey estimates blue crab abundance across the Bay. Juvenile and adult counts help describe changes in the population from year to year.'},
    ],
    evidence:'Grass acreage measures habitat cover across surveyed waters. The blue crab assessment estimates abundance Bay-wide. A reef assessment or shoreline observation applies to the site sampled. Each measure answers a different question.',
    updates:[
      {date:'2026-09-09',title:'Underwater grasses expanded in 2025',summary:'The Bay Program reported a 7% increase in estimated grass cover from 2024 to 2025. The largest gains came in the high-salinity zone, where eelgrass continued to expand into deeper waters.',
        publisher:'Chesapeake Bay Program',source:'https://www.chesapeakebay.net/news/pressrelease/chesapeake-bay-underwater-grass-increases-7-in-2025-nearing-2030-milestone',
        measure:{value:'89,385 acres',label:'Underwater grasses mapped in 2025',note:'Bay and tidal tributaries · interim milestone 90,000 acres',fraction:89_385/90_000}},
      {date:'2025',title:'Manokin River completed the five-tributary oyster restoration program',summary:'The Manokin River was the last project completed. Maryland’s Bay Barometer lists earlier projects in Harris Creek and the Little Choptank, Tred Avon, and upper St. Mary’s rivers.',
        publisher:'Chesapeake Bay Program',source:'https://www.chesapeakebay.net/files/Barometer-Fact-Sheet-2024%E2%80%932025-Maryland-FINAL.pdf'},
    ],
  },
  'amazon-reforestation':{
    subject:'Native forest recovery on degraded land',
    methods:[
      {title:'Direct seeding with native species',body:'Muvuca mixes seeds from many native plants and sows them together. Indigenous communities, farmers, and the Instituto Socioambiental helped develop and refine this approach in the Xingu region.'},
      {title:'Support natural regeneration',body:'Where seeds and young trees can still establish, protecting the site and reducing recurring disturbance can help forest regrow. Heavily degraded land can require more active planting or seeding.'},
      {title:'Track young forest over time',body:'Seedling survival describes establishment. Species diversity, canopy development, and survival through dry seasons help assess whether that early regrowth is becoming a forest.'},
    ],
    evidence:'The project spans areas along the southern edge of the Amazon as well as sites where natural regrowth is possible. Tree targets describe the scale of the plan. Early estimates from seeded sites describe establishment. Repeat observations are needed to assess long-term survival.',
    records:[{id:'RG-007',title:'Central Amazon Conservation Complex',reason:'Regional background on flooded forest, rainforest, and watershed protection.'},{id:'TL-006',title:'Landsat imagery',reason:'How repeated satellite observations help follow changes in forest cover.'}],
    updates:[
      {date:'2023',title:'Annual report recorded a slower start and promising seed establishment',summary:'Conservation International reported about one-fifth of the original target delivered as of 2023. The report attributes delays to wildfires, political disruption, and the pandemic, and describes favorable early estimates at native seeding sites.',
        publisher:'Conservation International',source:'https://www.conservation.org/docs/default-source/japan-documents/fy23-annual-report-web-compressed.pdf?sfvrsn=53221a3c_2#page=9',
        measure:{value:'~20%',label:'Share of the original target reported as delivered',note:'2023 annual report · original target of 73 million trees',fraction:.2}},
      {date:'2017-09-15',title:'Partners announced restoration across 30,000 hectares',summary:'The Brazilian environment ministry, Conservation International, and partners announced a goal of restoring 73 million trees. The effort formed part of the broader Amazonia Sustainable Landscapes Project.',
        publisher:'Conservation International',source:'https://www.conservation.org/news/massive-reforestation-effort-puts-down-roots-in-brazilian-amazon'},
    ],
  },
  amazon:{
    subject:'Protected forests and community stewardship',
    methods:[
      {title:'Maintain protected areas',body:'ARPA supports the management and financing of a network of protected areas in the Brazilian Amazon. Individual areas have different management requirements and patterns of use.'},
      {title:'Support community-led stewardship',body:'ARPA Comunidades extends the program into sustainable-use areas, where communities are involved in decisions about how to use and care for natural resources.'},
    ],
    evidence:'Acreage describes the area covered by the initiative. Forest loss, livelihood indicators, and conservation management records show different aspects of how that protection is working on the ground.',
    records:[{id:'RG-007',title:'Central Amazon Conservation Complex',reason:'Background on protected rainforest and floodplain ecosystems.'},{id:'TL-005',title:'QGIS',reason:'A tool for comparing boundaries, forest cover, and watershed data.'}],
    updates:[{date:'2025-11-17',title:'Brazil launched ARPA Comunidades',summary:'Brazilian communities, the government, and partners launched a program spanning 60 sustainable-use protected areas. The program includes support for community livelihoods and the creation or consolidation of additional protected areas.',
      publisher:'WWF',source:'https://www.worldwildlife.org/news/stories/government-of-brazil-communities-to-join-forces-to-conserve-nearly-60-million-acres-across-the-brazilian-amazon/',
      measure:{value:'60 areas',label:'Sustainable-use protected areas in the launch plan',note:'58.6 million acres covered by those areas'}}],
  },
  rhino:{
    subject:'Free-ranging black rhinos and communal conservancies',
    methods:[
      {title:'Community-led monitoring',body:'Local conservancies select people to train as rhino rangers. Save the Rhino Trust and its partners support training, equipment, and mentorship.'},
      {title:'Keep conservation work local',body:'Government, conservancies, and tourism partners help sustain monitoring on communal land. Tourism and ranger employment can bring benefits to the communities that share those landscapes with rhinos.'},
    ],
    evidence:'Training and ranger coverage describe the monitoring program. Population estimates require separate monitoring evidence. Public reporting can explain the work while withholding precise animal locations.',
    records:[{id:'SP-004',title:'Black rhinoceros',reason:'Species status, habitat, and threats across its range.'}],
    updates:[{date:'2022',title:'Community ranger mentor recognized at the African Conservation Awards',summary:'The Trust reported that Martin Nawaseb received a special mention in the Field Ranger category for mentoring community rangers and supporting sustainable rhino tourism in northwestern Namibia.',
      publisher:'Save the Rhino Trust Namibia',source:'https://www.savetherhinotrust.org/news.html'},
    {date:'2012',title:'Rhino Ranger Program began supporting community-selected rangers',summary:'The program pairs local selection with training and equipment, with participation from the Trust, Integrated Rural Development and Nature Conservation, and the Minnesota Zoo.',
      publisher:'Save the Rhino Trust Namibia',source:'https://www.savetherhinotrust.org/the-rhino-rangers.html'}],
  },
  elephants:{
    subject:'Elephant movement, connected ranges, and coexistence',
    methods:[
      {title:'Study how elephants move',body:'Tracking and field observations help show which habitats elephants use and how they move between them. This evidence informs work on corridors and infrastructure crossings.'},
      {title:'Work with farming communities',body:'Local groups adapt methods such as beehive fences and shared-water protections to the needs of particular landscapes. Training helps community practitioners pass on what they learn.'},
    ],
    evidence:'GPS tracks show the routes of the animals monitored. Coexistence work also needs evidence from nearby households, such as crop losses, maintenance costs, and whether the measures keep working over successive seasons.',
    records:[{id:'SP-003',title:'African savanna elephant',reason:'Species range, conservation status, and habitat pressures.'},{id:'TL-004',title:'GPS wildlife collar',reason:'What tracking data can reveal about movement and habitat use.'}],
    updates:[{date:'2026-04-20',title:'Community groups adapted coexistence tools across East Africa',summary:'Save the Elephants described site-specific work in Kenya, including beehive fences in Naibunga and safeguards for shared watering places. Its training model helps community leaders teach the approaches locally.',
      publisher:'Save the Elephants',source:'https://savetheelephants.org/news/scaling-coexistence-across-east-africa/'},
    {date:'2024',title:'Teams documented wildlife using railway underpasses in Tsavo',summary:'The annual report describes monitoring beneath the Mombasa–Nairobi railway. Elephants were the second-most frequently recorded users of underpasses after zebras.',
      publisher:'Save the Elephants',source:'https://savetheelephants.org/wp-content/uploads/2025/04/Save-the-Elephants-2024-Annual-Report.pdf#page=11'}],
  },
  reef:{
    subject:'Coral recovery and adaptation in a warming ocean',
    methods:[
      {title:'Help corals establish after disturbance',body:'The program has developed approaches such as collecting coral larvae for seeding and producing young corals in aquaculture for deployment on reefs.'},
      {title:'Test how interventions perform at reef sites',body:'Pilot deployments assess practical questions about survival, delivery, cost, and safety. Traditional Owners and delivery partners have helped shape the work and build capacity.'},
    ],
    evidence:'Early settlement and survival show how corals respond after deployment. Long-term recovery also depends on repeated heat stress, habitat conditions, and whether colonies grow and reproduce.',
    records:[{id:'RG-005',title:'Great Barrier Reef',reason:'The reef system, its ecological importance, and its exposure to heat stress.'}],
    updates:[{date:'2026-06-30',title:'Initial research phase concluded; field testing continues',summary:'The program completed its initial research and development phase in June 2026. The Australian Institute of Marine Science leads ongoing pilot deployments of selected interventions.',
      publisher:'Reef Restoration and Adaptation Program',source:'https://gbrrestoration.org/rrap-about-us/the-program-new/'},
    {date:'2025',title:'Larval seeding and aquaculture corals selected for pilots',summary:'The program recommended two approaches for early pilot deployment, based on technical readiness and potential benefits identified by its research.',
      publisher:'Reef Restoration and Adaptation Program',source:'https://gbrrestoration.org/rrap-about-us/pilot-deployments-program/'}],
  },
  'great-green-wall':{
    subject:'Dryland ecosystems and climate-resilient livelihoods',
    methods:[
      {title:'Restore land for local conditions',body:'Different parts of the Sahel and Sahara require different combinations of tree and ground cover, soil management, and support for farming or pastoral livelihoods.'},
      {title:'Coordinate across national programs',body:'The African Union framework brings together countries, regional bodies, and implementation partners. Decisions about specific sites remain tied to local ecosystems and land use.'},
    ],
    evidence:'Restored area, soil cover, vegetation survival, and livelihood indicators track different outcomes. Comparisons are most useful when they name the landscape, intervention, and time period.',
    records:[{id:'TL-007',title:'Sentinel-2 imagery',reason:'Satellite imagery for comparing vegetation and surface conditions over time.'}],
    updates:[{date:'2026-06',title:'A Southern African accelerator received approval',summary:'The African Union reported Global Environment Facility approval for an accelerator in the Southern African Development Community, extending the approach beyond the original Sahelian focus.',
      publisher:'African Union',source:'https://au.int/sw/node/46880'},
    {date:'2024',title:'The African Union set a ten-year implementation framework',summary:'The 2024–2034 framework combines ecosystem restoration with agriculture, forestry, pastoralism, and community resilience.',
      publisher:'African Union',source:'https://au.int/en/ggwi'}],
  },
  borneo:{
    subject:'Peat water levels, forest regrowth, and fire resilience',
    methods:[
      {title:'Rewet drained peat',body:'Blocking drainage canals helps retain water in peatlands. Keeping peat wetter addresses a condition that contributes to fire risk and peat degradation.'},
      {title:'Re-establish native forest',body:'Reforestation and local forest stewardship support recovery in damaged parts of the landscape. Tree establishment and peat rewetting need their own measurements.'},
    ],
    evidence:'A completed canal block is an activity. Water-table observations show whether a site is rewetting, and repeated tree surveys show whether vegetation is establishing.',
    records:[{id:'TL-007',title:'Sentinel-2 imagery',reason:'Regional context for mapping vegetation and changes in land cover.'}],
    updates:[{date:'2025',title:'The restoration program passed 1,000 dams installed',summary:'Borneo Nature Foundation reported building 80 dams and fully blocking five drainage canals in 2025. The cumulative total covers work since its peatland restoration program began in 2010.',
      publisher:'Borneo Nature Foundation',source:'https://borneonaturefoundation.org/year-highlights/2025-round-up/',
      measure:{value:'80 dams',label:'New dams reported in 2025',note:'Five drainage canals were fully blocked that year'}}],
  },
  galapagos:{
    subject:'Endemic species and their roles in island ecosystems',
    methods:[
      {title:'Restore giant tortoise populations',body:'The initiative breeds and raises tortoises for release alongside the Galápagos National Park Directorate. Health checks and site preparation are part of the work before release.'},
      {title:'Track ecological recovery after release',body:'Tortoises can shape vegetation and move seeds. Following the released animals and changes in habitat over time helps assess whether those ecological functions are returning.'},
    ],
    evidence:'Release totals describe how many individuals were moved. Survival monitoring, reproduction, and changes in vegetation are needed to assess longer-term species and ecosystem recovery.',
    records:[{id:'RG-004',title:'Galápagos Islands',reason:'Archipelago context for understanding island-level restoration.'}],
    updates:[{date:'2026-02-20',title:'Floreana-lineage tortoises returned to Floreana Island',summary:'Galápagos Conservancy reported release of 158 young tortoises after preparation and breeding work with the national park. The release begins a longer period of monitoring and habitat restoration.',
      publisher:'Galápagos Conservancy',source:'https://www.galapagos.org/bringing-hope-to-floreana/',
      measure:{value:'158 tortoises',label:'Floreana-lineage tortoises released',note:'First release on Floreana · 20 February 2026'}},
    {date:'2012',title:'The giant tortoise restoration initiative began',summary:'The Galápagos National Park Directorate and Galápagos Conservancy convened the initiative that became Iniciativa Galápagos.',
      publisher:'Galápagos Conservancy',source:'https://www.galapagos.org/projects/iniciativa-galapagos/'}],
  },
};
