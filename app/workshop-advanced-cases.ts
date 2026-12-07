export type AdvancedCase = [
  title:string,
  situation:string,
  better:string,
  weaker:string,
  reasoning:string,
  deliverable:string,
];

export const advancedCases:Record<string,AdvancedCase> = {
  'infrastructure:site-planning': [
    'Replan around a seasonal access conflict',
    'A field station has one sheltered entrance and a second route that crosses the low swale. In late winter the swale is wet, and two teams need to move equipment through the site.',
    'Observe both routes in the wet period and draw a protected turnaround on the higher approach.',
    'Keep both dry-weather routes on the drawing without showing which work depends on the swale.',
    'A seasonal route has a condition of use. The plan needs the predicted closure period, a verification point, and a workable alternate sequence.',
    'Provide a winter overlay and an equipment movement diagram. Mark the site visit observations needed before choosing a permanent entrance.',
  ],
  'infrastructure:drafting': [
    'Reconcile dimensions after a design change',
    'A scaled plan shows a door edge at 1.2 m from a joint. A late change moves it 200 mm while the corresponding section, cut marker, and clearance schedule still show the older version.',
    'Update the dimensions from the common datum in all views and recheck both clearances.',
    'Move only the door graphic and let the builder infer the difference.',
    'Correspondence depends on references and revisions, even when the page appears consistent at a glance.',
    'Issue a small revision packet with clouded changes, coordinated dimensions, and a one-line check for each affected view.',
  ],
  'infrastructure:construction-materials': [
    'Compare the life cycle of wet-service parts',
    'A removable part gets scratched during cleaning. One material costs less initially but requires recoating, and a second is easier to inspect but harder to source in the region.',
    'Compare initial fabrication, inspection access, repair timing, availability, and replacement across the same service period.',
    'Choose based on the original purchase price alone.',
    'The maintenance interval and availability of repair can change whether a low purchase price yields a durable installation.',
    'Make a comparison over three hypothetical service intervals and write the observation that would trigger a replacement inspection.',
  ],
  'infrastructure:buildings-bridges-civil-works': [
    'Read support movement in a conceptual detail',
    'A classroom bridge drawing has a bearing with a slot and one with a fixed pin. Both support the deck vertically, but their movement arrows differ.',
    'Trace the vertical path separately, then identify the restraint each support offers in the diagram.',
    'Label both as rigid because both support the same deck.',
    'A support can carry vertical load while allowing movement in another direction. Details determine how the system idealizes those actions.',
    'Annotate support constraints and mark the questions a qualified structural designer would check before assessing a real drawing.',
  ],
  'infrastructure:circuits': [
    'Review a simulator trace with two parallel paths',
    'In a classroom schematic, one indicator turns off when a branch switch opens, but a second indicator on a separate return stays lit.',
    'Trace a source-to-return path for each branch and compare the switch locations.',
    'Infer that the simulator is broken because a switch always controls the whole schematic.',
    'An open branch interrupts only paths passing through it. A parallel path can remain complete.',
    'Draw both states on a paper schematic and record how you would verify each branch in a simulated meter view.',
  ],
  'infrastructure:sensors': [
    'Separate drift from the environmental signal',
    'Two project loggers agree at setup. One is consistently higher two months later and both show rapid changes during midday. A reference instrument can visit once.',
    'Compare all devices together under two stable conditions and retain time-of-day information.',
    'Subtract the current gap from every reading in the historical series.',
    'One comparison cannot establish when an offset developed or whether it varies across conditions.',
    'Create a field comparison sheet and a reporting note that distinguishes raw series, suspected drift, and corrected interpretation.',
  ],
  'infrastructure:device-repair': [
    'Separate intermittent faults from a permanent failure',
    'A disconnected classroom logger works on the bench but the simulated symptom reappears every time the case is opened.',
    'Catalog what changes with the case position and test those factors individually in the training exercise.',
    'Replace all of its removable modules between tests.',
    'A reproducible trigger makes an intermittent failure distinguishable when only one factor is varied.',
    'Write a decision tree with a reproduction step, an isolation step, and documentation needed for authorized service.',
  ],
  'infrastructure:networking': [
    'Read an outage backfill correctly',
    'The gateway reconnects Friday and delivers 800 observations collected since Monday. The dashboard shows 800 new records at noon using their arrival time.',
    'Graph observation time and keep arrival time as a delivery-quality field.',
    'Treat the spike in arrival count as a spike in environmental activity.',
    'Event time describes what was observed. Arrival time describes the transport system.',
    'Write a corrected aggregation specification and a sample backfill test with duplicate and late records.',
  ],
  'infrastructure:software': [
    'Design a safe edit to a submitted record',
    'A unit was entered incorrectly on an observation that already appears in the review queue. The original measurement value needs to stay traceable.',
    'Record the revised value and unit with a reference to the original and the reason for correction.',
    'Overwrite the reviewed record silently and leave the old display cached.',
    'A reviewer needs to identify which version supports an exported chart and reconcile changes made later.',
    'Design the update and readback states for an observation correction. Include permissions for the simulated roles and a conflict case involving two edits.',
  ],
  'infrastructure:cloud-systems': [
    'Rehearse restoring a published snapshot',
    'A training summary was published at 10 a.m. Later a private record is revised. The team wants to reconstruct exactly what was visible that morning.',
    'Keep immutable input and publication identifiers and record which transform ran.',
    'Use the newest private table and assume it can recreate the older public page.',
    'Reproducibility requires knowing which inputs, access rules, and transform generated the release.',
    'Specify artifacts and a classroom restore drill. Include a check that the rebuilt public snapshot exposes only approved fields.',
  ],
  'transport:cars': [
    'Account for equipment and return-trip conditions',
    'On an exercise route the driver can approach via a paved lane but must leave along a gravel bypass after the gate closes.',
    'Verify constraints for both segments and the loaded vehicle, including an alternate if conditions change.',
    'Choose based on the paved outward route.',
    'Route feasibility depends on equipment, access timing, and the return leg as well as the initial segment.',
    'Plan a fictional trip table with two time windows, one hard route limit, and one decision point before loading.',
  ],
  'transport:boats': [
    'Test a deck layout through a complete work cycle',
    'A sketch leaves a clear route when idle. During sampling the case opens across the access path and two people exchange positions.',
    'Draw positions and open-case footprints step by step for the full operation.',
    'Measure clearance only on the empty deck.',
    'Workspace envelopes include people, doors, lids, and the object while it moves.',
    'Produce a timed deck-plan storyboard in four frames and identify constraints to review with the qualified vessel lead.',
  ],
  'transport:aircraft': [
    'Budget the useful portion of a mapping mission',
    'Two imaginary aircraft both advertise 30 minutes of endurance. One needs 12 minutes for approach and return, while the other needs eight.',
    'Compare usable observation time after transit and the documented reserve in the same conditions.',
    'Compare the advertised 30-minute values alone.',
    'Operation overhead and reserve reduce the time available for the actual observation. Keep planning assumptions separate from official operating instructions.',
    'Draw a classroom mission timeline with time at the subject, verification where applicable, and a decision about evidence still needed from the qualified operator.',
  ],
  'transport:vehicle-maintenance': [
    'Explain a repeat inspection with a trend',
    'Two classroom inspection sheets report acceptable results, but one is approaching the follow-up boundary under the same inspection method.',
    'Record the actual readings, specification, and any follow-up requirement from the manual.',
    'Report both as “pass” and discard the measurements.',
    'A status label omits the difference between a stable measurement and a value nearing a service criterion.',
    'Write a sample handoff with three comparable fictional measurements, a criterion reference, and conditions that would trigger authorized review.',
  ],
  'transport:materials': [
    'Compare an assembly after a material substitution',
    'The shop replaces a material with a seemingly stronger option. Its mass, stiffness, and connection with the fasteners differ.',
    'Recheck the complete assembly against weight, stiffness, connection compatibility, and maintenance.',
    'Keep the old geometry and conclude the substitution is better because its strength is higher.',
    'Material properties interact with geometry and interfaces. A strength number alone does not establish performance.',
    'Draft a proposed substitution note with the dimensions, environmental exposure, and approval questions for a qualified reviewer.',
  ],
  'transport:cad': [
    'Run a design-variation verification',
    'The panel width changes but the fixture anchors belong to a fixed mating pattern. An automatic edit moves a bolt while preserving the attractive centered appearance.',
    'Check the mating dimensions against the datum and separate fit constraints from visual centering.',
    'Use the view that looks centered as the acceptance check.',
    'A model that looks reasonable can fail interface dimensions. Parametric constraints encode the conditions that must persist.',
    'Prepare two variant drawings with a verification table for pitch, offset, and reference face.',
  ],
  'transport:machining': [
    'Compare tolerance and inspection feasibility',
    'A sketch specifies a close distance between a hidden inside wall and an outer corner. The classroom measurement setup cannot reach the corner at the prescribed depth.',
    'Define an accessible datum and have the measurement plan checked alongside the drawing.',
    'Set a smaller tolerance without changing the verification method.',
    'A tolerance is usable when the physical feature and verification method can be identified and measured repeatably.',
    'Write a source drawing revision and inspection sequence for the sample part. Highlight what still requires an instructor’s equipment review.',
  ],
  'transport:3d-printing': [
    'Reconcile dimensional error with orientation',
    'Two classroom prints use the same file and filament. One holes-size error is different near a supported surface while dimensions elsewhere match.',
    'Compare the orientation, support contact, and two control dimensions before editing the whole model.',
    'Apply the same global scale correction to both prints.',
    'Local errors can arise from support or deformation. Scaling the whole model may introduce error where dimensions already match.',
    'Create a verification chart with three measurements per orientation and one targeted change to test with a coupon.',
  ],
  'transport:robotics': [
    'Verify restart behavior in a simulator',
    'A training rover restarts halfway through a survey route. The last position record exists, but the actuator command state is unknown.',
    'Resume from a confirmed safe state and reassess pose and path before issuing simulated movement.',
    'Repeat the last stored movement immediately.',
    'A command record shows intent. Confirmation and current observations are needed to locate the machine after an interruption.',
    'Make a state transition table for power loss, signal restoration, and human clearance in a simulated environment.',
  ],
  'transport:automation': [
    'Choose an idempotent verification state',
    'An assembly simulator receives the same completion signal twice after retrying a message. The dashboard reports two finished parts.',
    'Tie completion to a stable work ID and retain acknowledgement separately.',
    'Increment the completed count every time the same signal arrives.',
    'Once-only outcomes require deduplication of repeated reports even when repeated delivery is expected.',
    'Describe a before-and-after log and test delayed, duplicated, and partially completed steps.',
  ],
  'graphics:research': [
    'Audit search coverage across sampling frames',
    'One paper measures open-water abundance at a regional scale. Another records a seasonal shoreline count with a much narrower method.',
    'Specify which claim each record can support and where coverage differs.',
    'Combine the numbers into a single trend for the same population.',
    'The evidence can complement a question while representing different sampling units and coverage.',
    'Make a comparison table and write a narrower question supported by both sources.',
  ],
  'graphics:databases': [
    'Store amended observations without changing site identity',
    'A renamed site has overlapping historical records and one survey measurement must be corrected with a new method label.',
    'Use the stable site ID and record versions of the observation and method.',
    'Update every past record to the newest name and method regardless of survey year.',
    'Separating identity, site naming, and observation versions keeps history searchable and protects provenance.',
    'Draw a data model with one renamed site and three observations, then write how you would reconstruct each historical report.',
  ],
  'graphics:statistics': [
    'Explain comparison when sampling effort changes',
    'A site log has 36 sightings over three hours and another has 45 sightings over five hours. Uptime and observation conditions may still differ.',
    'Compare rates provisionally, report the effort, and document differences in detectability.',
    'Rank the second site higher because its total count is larger.',
    'The raw totals are not commensurate when exposure differs. Effort normalization alone still does not correct for detectability.',
    'Compute both rates, list two limitations, and draft clear wording for a data note.',
  ],
  'graphics:data-visualization': [
    'Design a comparison with incomplete years',
    'A yearly habitat series contains one absent survey, one partial coverage year, and one measured zero.',
    'Mark the zero as observed and show missing and partial coverage with distinct visual cues.',
    'Plot all three as zero and connect the neighboring points.',
    'Each kind of evidence has different implications. A zero, absence of measurement, and incomplete survey are distinct states.',
    'Build a chart with a legend and one plain-language annotation explaining how the three years should be read.',
  ],
  'graphics:machine-learning': [
    'Challenge a model on a geographically new test set',
    'A species classifier predicts well on images from its usual camera station. A neighboring region uses a different camera and has similar-looking species.',
    'Measure performance separately on an independent labeled subset from the new region.',
    'Assume existing accuracy transfers because the labels have familiar names.',
    'A shift in acquisition or class frequencies can hurt performance even if the label names match.',
    'Define a holdout plan, a simple baseline, and criteria for human review of uncertain predictions.',
  ],
  'graphics:camera-work': [
    'Reconstruct a photograph pair with mismatched viewpoints',
    'A subject looks shorter in a later image taken closer to the plane of the habitat.', 'Repeat a known viewpoint and include a scale reference in the subject plane.', 'Compare pixel height across the two photos.', 'Perspective can change apparent proportion even with the same camera settings.', 'Sketch both camera planes and write a capture plan for a comparable recheck.',
  ],
  'graphics:lighting': [
    'Recover evidence lost in glare',
    'A reflective shell shows a clipped highlight over the feature you need to describe.', 'Move or diffuse the lighting in a matched reference photograph and check clipped areas.', 'Raise exposure until the highlight looks brighter.', 'A clipped channel has lost variation. Changing reflection angle or light size can reveal the surface.', 'Create a diagram of the before and after light positions and annotate which details become readable.',
  ],
  'graphics:photo-editing': [
    'Distinguish a cleaned crop from an altered record',
    'A distracting leaf covers part of the frame. It also identifies the vegetation close to the subject.', 'Keep the original and label a detail crop that omits the leaf without claiming unchanged context.', 'Remove the leaf from the only copy with a retouching tool.', 'Editing can change the set of observations available to later readers.', 'Export an annotated original and an edited crop with a short provenance note.',
  ],
  'graphics:wildlife-photography': [
    'Choose an observation frame when a subject changes behavior',
    'A bird becomes alert when people move along the boardwalk and returns to resting when they stop.', 'Stay at the approved viewpoint and capture habitat context or stop if the behavior changes again.', 'Approach rapidly so the moment is captured before it leaves.', 'An image can measure a response to disturbance instead of documenting ordinary behavior.', 'Plan a sequence with non-disruptive frames, observable stop cues, and a fallback subject.',
  ],
  'graphics:sports-photography': [
    'Follow movement with a designated safe position',
    'A finish is partially obscured from the position that covers the start.', 'Divide coverage across approved angles and accept a gap where the event rules require it.', 'Step into the participant route for an unobstructed view.', 'Coverage plans must preserve participant and official circulation.', 'Create a four-shot coverage grid with time, expected action, permitted position, and fallback.',
  ],
  'graphics:live-performance-photography': [
    'Prepare exposure for a fast lighting cue',
    'A spotlight arrives immediately after a dim transition and changes exposure by several stops.', 'Use rehearsal to test a fallback exposure and choose which moment the shot needs.', 'Keep the dim-state setting for the spotlight and assume the highlights can be recovered.', 'Exposure settings that preserve shadow can clip the later bright scene.', 'Make a cue-to-setting reference and identify one moment where silhouette is the intended result.',
  ],
  'community:civic-life': [
    'Invite people missing from a decision record',
    'Only organizations that regularly file comments appear in the meeting summary.', 'Identify affected groups through additional public records and plan accessible ways to solicit their views.', 'Treat the comment list as a census of the people affected.', 'Participation pathways influence who appears in official records.', 'Design an outreach matrix with methods, barriers, and how feedback will be attributed.',
  ],
  'community:public-policy': [
    'Compare a draft rule and its adopted version',
    'An old draft has a larger exclusion zone than the signed policy and still appears in a search.', 'Find the adopted instrument, effective date, map references, and subsequent versions.', 'Use the first version that matches the search terms.', 'A publicly available draft may never take effect.', 'Mark changed clauses and explain which version informs each fictional decision.',
  ],
  'community:entrepreneurship': [
    'Test demand with a small service pilot',
    'A survey shows enthusiasm for a field calendar, but an initial sign-up form receives few responses.', 'Check friction and willingness to use the existing workflow before adding new features.', 'Use survey enthusiasm as proof there is demand for a full platform.', 'Stated interest and observed behavior can differ.', 'Build a small pilot with predeclared success criteria and a plan for interviewing people who did not use it.',
  ],
  'community:finance': [
    'Trace the effect of delayed funding',
    'A grant covers a season’s budget but the bulk payment comes after equipment deposits are due.', 'Compare dated receipts and commitments and evaluate which deposit can be deferred.', 'Check only whether annual income exceeds annual cost.', 'Liquidity depends on when money is available.', 'Build a monthly cash table with one delayed payment and note when a shortfall first appears.',
  ],
  'community:marketing': [
    'Evaluate an action-focused message test',
    'Two versions receive similar readership, but only one produces more completed volunteer sign-ups.', 'Compare completed sign-ups per eligible visitor and check whether distribution was similar.', 'Rank by total views in isolation.', 'Views measure attention. The intended action requires a more directly aligned outcome.', 'Write a two-variant testing brief with one primary measure and a fair distribution method.',
  ],
  'community:supply-chains': [
    'Plan around a recurring bottleneck',
    'Every replaceable housing is available, but its reusable gasket has a long lead time.', 'Map compatible substitutes, inspection, and replenishment for the critical part.', 'Order extra housings because they are the visible item.', 'The lowest-availability required component controls whether the system can ship.', 'Draw a dependency plan with lead times, compatibility approval, and a reorder trigger.',
  ],
  'health:anatomy': [
    'Resolve overlapping structures on two views',
    'A label arrow appears to land on different structures in frontal and lateral teaching diagrams.', 'Orient both views and trace the label against shared landmarks.', 'Assign both arrows from their screen position alone.', 'Superimposed shapes can change with viewing plane.', 'Make a two-view reference card with planes, anatomical side, and overlapping landmarks.',
  ],
  'health:disease-prevention': [
    'Interpret prevention evidence in an intended setting',
    'A broad public-health bulletin and an occupational protocol give different instructions for their audiences.', 'Record the affected setting, audience, document dates, and responsible authority for each.', 'Combine sentences from both into one generalized rule.', 'Prevention guidance is linked to exposure and setting.', 'Compare two supplied bulletins and mark what requires interpretation by the responsible health lead.',
  ],
  'health:emergency-care': [
    'Distinguish training records and scope',
    'One person attended a first-aid talk and another completed a supervised practical course.', 'Compare the assessments, dates, and intended roles from the training records.', 'Treat the same topic name as proof of equivalent competence.', 'Awareness and practical certification answer different questions.', 'Draft a roster template showing qualifications to be confirmed by the project lead.',
  ],
  'health:rehabilitation': [
    'Compare a follow-up to its baseline',
    'A case note records a more favorable result using a different measurement setup.', 'Check what changed in the method before interpreting the difference as progress.', 'Combine the numbers as directly comparable.', 'Changes in procedure and outcome can produce similar apparent trends.', 'Annotate a fictional chart with baseline conditions and questions for the clinical reviewer.',
  ],
  'health:cooking': [
    'Separate batch size from a recipe change',
    'A doubled batch gives a different result even though ingredient proportions stay the same.', 'Compare tray area, depth, heat distribution, and timing before changing ratios.', 'Adjust seasoning to explain the entire change.', 'Scale can alter how a preparation heats or dries without changing its proportions.', 'Compare two instructor-approved batch plans with dimensional notes and a description of the observable differences.',
  ],
  'health:fermentation': [
    'Read evidence of a controlled process',
    'Two recipes give different storage instructions even though the finished foods look similar.', 'Compare approved process sources, ingredients, and intended storage.', 'Generalize storage conditions from appearance.', 'A finished appearance cannot verify how a food was processed or whether a tested method applies.', 'Prepare a paper comparison identifying process controls and the references that establish them.',
  ],
  'health:food-safety': [
    'Track a substitute through the ingredient record',
    'A supplier substitutes a package with a similar name before a volunteer event.', 'Read the replacement label, update the ingredient sheet, and have the project food lead approve it.', 'Reuse the original allergen sheet unchanged.', 'A replacement may have different ingredients or preparation risks.', 'Run a tabletop menu handoff with one substitution, one unknown, and a responsible reviewer.',
  ],
  'health:growing-ingredients': [
    'Explain variation inside one growing season',
    'Two beds planted on the same day develop at different rates.', 'Record exposure, variety, water, and visible growth stage on comparable intervals.', 'Assign the difference entirely to the calendar date.', 'Environment and starting conditions can vary across a short distance.', 'Draw a garden log for the two beds with repeatable observations and a review date.',
  ],
  'health:preservation': [
    'Evaluate instructions when packaging changes',
    'A process chart was written for one product size, while the class comparison uses a different container.', 'Check the tested source for applicability and identify unsupported conditions.', 'Assume both process times are interchangeable.', 'Geometry and storage conditions can change the process conditions an approved instruction covers.', 'Produce an applicability checklist for a supplied preservation procedure and its proposed variant.',
  ],
  'athletics:martial-arts': [
    'Compare training accounts from two periods',
    'Two historical accounts describe different etiquette in schools that share a tradition.', 'Document period, school, and purpose of each account.', 'Choose whichever sounds more authentic without checking the source.', 'Practices can vary within a tradition and evolve over time.', 'Prepare an attributed timeline and a note specifying what the accounts do and do not generalize to.',
  ],
  'athletics:competition-rules': [
    'Work through a tie under different divisions',
    'Two competitors are tied in a fictional event, and the youth division uses a different tie rule.', 'Check the division and applicable edition before applying the tie-break.', 'Apply the senior rule to every class.', 'A shared activity can have division-specific procedures.', 'Build a comparison table and score a disputed classroom example under each rule set.',
  ],
  'athletics:judging': [
    'Separate observed error and overall impression',
    'Two judges agree about a specific movement but differ strongly on the total score.', 'Check the criterion weights and each judge’s evidence before calculating a revised total.', 'Average the totals without examining any criterion.', 'A scoring discrepancy may come from rubric weighting or interpretation rather than observation.', 'Write a reconciliation note with separate evidence and score columns.',
  ],
  'athletics:stage-choreography': [
    'Preserve the illusion during a camera change',
    'A non-contact reaction reads clearly from the audience angle but looks misaligned in a reverse shot.', 'Translate the illusion into edited angles and maintain the agreed performer separation.', 'Move performers closer solely to make the reverse shot work.', 'Separation and blocking remain part of the rehearsal requirements as coverage changes.', 'Storyboard a two-angle non-contact scene and identify cues for coordination and stop.',
  ],
  'athletics:strength-training': [
    'Compare a weekly plan by its intended outcome',
    'Two published training examples differ in frequency and structure, without sharing an intended audience.', 'Compare stated goals, training context, and outcome measures before ranking them.', 'Rank the higher-frequency plan as universally more effective.', 'Program design and evidence depend on context.', 'Write a descriptive comparison of two provided examples and flag where a qualified coach would individualize a decision.',
  ],
  'athletics:biomechanics': [
    'Identify a viewpoint artifact in motion',
    'An apparent difference in joint alignment emerges after the second camera is moved.', 'Compare the same movement phase and confirm the viewpoint before interpreting the change.', 'Attribute it to a real movement difference immediately.', 'Projection can alter visible alignment when camera position changes.', 'Make a frame comparison with a landmark overlay and note what cannot be measured from the clip.',
  ],
  'athletics:coaching': [
    'Assess a cue without stacking instructions',
    'A learner hears three changes at once and their next attempt varies on all three dimensions.', 'Test one clear cue and observe one named result first.', 'Add a fourth cue before trying again.', 'Single changes make feedback easier to understand and evaluate.', 'Run a short practice observation sheet with times, cues, and a check of learner understanding.',
  ],
  'athletics:mobility': [
    'Check compensations in an observation',
    'A later reach appears farther but the person changes torso position.', 'Document the setup and whether the changed position is within the assessment rule.', 'Compare reach distance alone.', 'Different starting posture can change the measurement independently of the targeted motion.', 'Annotate both attempts for reference points and state the limit of the comparison.',
  ],
  'athletics:recovery': [
    'Compare different indicators of recovery',
    'A self-report improves the next morning while a performance measure stays below baseline.', 'Report both indicators, their timing, and what each can describe.', 'Drop the measure that disagrees with your conclusion.', 'Readiness and observed performance are related but distinct.', 'Make a chart of the reported indicators and discuss why one cannot substitute for the other.',
  ],
  'modeling:tabletop-strategy': [
    'Compare strategies under changed turn order',
    'An action appears dominant until the opponent acts first in the variant rules.', 'Recompute branches with the variant turn order.', 'Transfer the original recommendation unchanged.', 'Available information and the order of moves alter which outcomes are reachable.', 'Write a counterexample and explain the conditions that restore the original recommendation.',
  ],
  'modeling:role-playing': [
    'Keep a scenario moving after a failed check',
    'A group misses an evidence roll needed to prove who used a trail.', 'Reveal a partial clue through another path with a clear trade-off.', 'Stop the encounter until the same roll succeeds.', 'Consequences can preserve uncertainty and still sustain agency.', 'Create a failure branch and a consequence table for three choices.',
  ],
  'modeling:esports': [
    'Identify a team handoff problem in a replay',
    'Two teammates both respond to the first cue while an expected coverage role goes unfilled.', 'Reconstruct the communication and role assignments as the players knew them.', 'Judge the play solely by the final scoreboard.', 'Role ambiguity and information at decision time matter independently of the score.', 'Tag three timestamps and write an agreed cue and confirmation that a team could test.',
  ],
  'modeling:playtesting': [
    'Distinguish a usability issue from a rule dispute',
    'Three people miss a legal move before explanation and use it comfortably after a reminder.', 'Test whether presentation makes the rule discoverable without prompting.', 'Treat the behavior as proof the underlying strategy is unbalanced.', 'Discovery and strategic balance require different evidence.', 'Design an A/B card layout test with a single observable task and a neutral guide.',
  ],
  'modeling:creatures-props': [
    'Correct a sculpt that reads only from the front',
    'A modeled animal appears close to the reference in the front view but lacks mass in the rear three-quarter view.', 'Compare primary volumes from multiple views before adding texture.', 'Paint a shadow in the front view to make it seem thicker.', 'View-dependent fixes can conceal errors in form.', 'Record a turntable comparison and mark the altered volume in three frames.',
  ],
  'modeling:digital-sculpting': [
    'Use a simplified mesh to evaluate broad form',
    'A detailed model needs a change to the overall head angle.', 'Check a simplified version and adjust the pose before reprojecting detail.', 'Add surface features to distract from the angle mismatch.', 'The broad form controls silhouette and will affect how details sit.', 'Save a before-and-after view and explain the order of form and detail edits.',
  ],
  'modeling:textures': [
    'Test a material under a second light rig',
    'A prop looks wet under one harsh light but plastic under diffuse lighting.', 'Compare roughness and scale under both rigs while holding base color stable.', 'Pick the image with the brightest highlight and stop there.', 'Material cues should remain plausible across likely display lighting.', 'Make a matched four-tile test showing two settings under two lights.',
  ],
  'modeling:clay-sculpting': [
    'Correct balance across reference templates',
    'A clay study has the right outline but is heavier on one side than shown in its reference pose.', 'Use two profile guides and compare masses against a datum.', 'Correct only the smallest surface details.', 'Balance is governed by where the major volumes sit.', 'Show one primary volume correction as two photos and a profile overlay.',
  ],
  'modeling:3d-printing': [
    'Test fragile features before printing a full prop',
    'A prop has several thin tips that vary in visibility and print orientation.', 'Print or simulate representative test pieces and check the supported shape at final scale.', 'Use an enlarged render as proof all tips will print.', 'A surface that looks distinct at screen scale can disappear in a small physical object.', 'Document a prototype coupon with thickness checks and a revised geometry proposal.',
  ],
  'art:illustration': [
    'Push a pose while keeping the anatomy readable', 'A thumbnail exaggerates a turn but moves the supporting joint to an implausible location.', 'Exaggerate the gesture and compare body landmarks to the reference.', 'Hide the joint behind a painted detail.', 'Gesture and proportion work together to communicate a believable action.', 'Make a reference, realistic study, and stylized study with shared landmarks.',
  ],
  'art:storyboards': [
    'Repair a confusing screen-direction change', 'After a cut, a volunteer appears to walk back toward a gate even though the story continues away.', 'Use an orienting frame or adjust the crossing angle.', 'Ask the audience to infer the correct movement from the caption.', 'Visible orientation cues clarify direction between frames.', 'Redraw the troublesome sequence with one comparison strip and timeline.',
  ],
  'art:character-movement': [
    'Make a difficult transition register on silhouette', 'A turn reads as a slide because both planted and moving feet shift in the same frames.', 'Separate the contact phase from the traveling limb and test the key poses.', 'Smooth all paths before checking contacts.', 'Contact points create a stable reference that communicates weight.', 'Block the motion with a timing strip and mark planted intervals.',
  ],
  'art:stop-motion': [
    'Use exposure notes to diagnose sequence flicker', 'A sequence with fixed lamps flickers when a light prop enters the frame.', 'Review whether automatic exposure changed on adjacent frames.', 'Reshoot with a brighter lamp and no exposure references.', 'Automatic exposure can respond to changes in scene composition.', 'Create a test strip with locked settings and annotate two frames where the change matters.',
  ],
  'art:garment-sketching': [
    'Resolve one hidden construction junction', 'The side pocket disappears between the front and back sketches, and the closure location is ambiguous.', 'Add a scaled side or section inset with join and closure details.', 'Make the main drawing more decorative.', 'A construction view communicates connections a beauty sketch can omit.', 'Deliver front, back, and detail views with a consistent reference grid.',
  ],
  'art:patternmaking': [
    'Inspect an intentional length difference at a seam', 'A shoulder piece appears longer than its matching piece, but the pattern marks ease between two notches.', 'Compare stitch-line segments and confirm the marked ease.', 'Trim away the difference at the cut edge.', 'Intentional ease is part of the assembly and can be mistaken for error.', 'Trace and measure the joined seam on a paper prototype and label the ease zone.',
  ],
  'art:textiles': [
    'Compare swatches after a change in orientation', 'Two surface swatches have similar stretch when tested lengthwise but differ sharply diagonally.', 'Test the directions the garment uses and record construction and orientation.', 'Treat the lengthwise test as the full material comparison.', 'Fabric behavior can depend on warp, weft, bias, or knit direction.', 'Make a directional sample card with a garment panel recommendation and limitations.',
  ],
  'art:costumes': [
    'Test a costume concept across two lighting states', 'A character’s jacket blends into the set in one scene while reading clearly in another.', 'Test silhouette and contrast under both scene lights.', 'Approve only the best-lit reference photograph.', 'Stage lighting affects recognition across the whole performance.', 'Create paired scene thumbnails and suggest a visible change that preserves the character design.',
  ],
  'art:digital-clothing': [
    'Diagnose clipping caused by pose rather than static fit', 'A skirt intersects the leg only during a fast turn.', 'Compare static fit and representative frames, and test geometry and simulation settings separately.', 'Scale the entire garment until the one frame looks clear.', 'Animation errors may depend on motion or simulation instead of base size.', 'Document the affected interval, one isolated change, and a check that other poses still fit.',
  ],
  'ecology:gis': [
    'Check area comparisons after reprojection', 'Two nearby polygons are stored in degrees and an area tool reports values in square map units.', 'Use an appropriate area calculation and verify the unit and reference system.', 'Read the numerical value as square meters directly.', 'Coordinates in degrees are angular, and projection affects area operations.', 'Recalculate two mock polygons with explicit units and annotate the verification method.',
  ],
  'ecology:terrain-mapping': [
    'Use a terrain profile to test a suspected channel', 'A shaded map hints at a drainage feature narrower than the source grid spacing.', 'Inspect contours, profiles, and resolution before assigning a definite channel.', 'Draw the channel precisely from the shaded screenshot.', 'Rendering can suggest detail beyond the source observations.', 'Prepare two cross-sections and an uncertainty note for a field check.',
  ],
  'ecology:weather': [
    'Compare records when clocks differ', 'An automated reading is logged in UTC and a local field log is timestamped without offset.', 'Document both conventions and resolve timing before matching observations.', 'Assume the same displayed hour describes the same observation.', 'A time-zone error can create or hide a relationship between conditions and observations.', 'Write a matching table with both times and one case that should remain unpaired.',
  ],
  'ecology:hydrology': [
    'Recheck drainage after a site modification', 'A new embankment crosses the path where a model previously showed overland flow.', 'Compare dated topography and documented openings before updating the flow sketch.', 'Treat the older model as definitive because it has more detail.', 'A newer physical feature can redirect or constrain flow regardless of old map detail.', 'Annotate before-and-after drainage sketches with a verification point and a source date.',
  ],
  'ecology:habitat-conservation': [
    'Use a reference area to interpret a change', 'Planted vegetation expands inside a treatment area and nearby unmanaged habitat expands too.', 'Compare the change in each area, study coverage, and investigate shared conditions.', 'Attribute all new cover to planting.', 'A broader change can affect both areas and complicate attribution.', 'Build a before-after comparison with a reference area and one confound to investigate.',
  ],
  'ecology:systems-design': [
    'Identify a delay that reverses an early interpretation', 'A model reports an immediate operating cost increase, while habitat response is visible only two seasons later.', 'Track financial and ecological indicators on their appropriate timescales.', 'Assess the intervention solely by the initial month.', 'Feedback and measurement delays can prevent early outcomes from answering long-term questions.', 'Revise a loop diagram and add a monitoring interval for each variable.',
  ],
  'ecology:numerical-models': [
    'Find two settings that explain the same endpoint', 'A classroom population index reaches the same final value under two inputs with different annual trajectories.', 'Compare the full curves and name an observation that might distinguish them.', 'Assume equal endpoints prove the mechanism was the same.', 'Different mechanisms can produce an identical result at one snapshot.', 'Draft a four-run design and choose an observation schedule. Use the simulator only in Guided practice.',
  ],
  'ecology:real-time-physics': [
    'Compare collision results at two update settings', 'A simulated object misses a narrow obstacle when animation is run at a different step size.', 'Record step size, speed, collision configuration, and sample timing.', 'Move the obstacle on every run until it looks right.', 'A reproducible comparison isolates whether the geometry or timing caused the observed skip.', 'Make a test matrix with fixed geometry, two step sizes, and a defined collision pass condition.',
  ],
  'emergencies:outdoor-navigation': [
    'Identify uncertainty after an expected landmark is missing', 'A supervised classroom route exercise reaches a junction that does not match the map age or description.', 'Pause the exercise at the decision point and compare independent reference features.', 'Continue to the expected checkpoint based on distance alone.', 'Travel distance cannot confirm a location when competing routes exist.', 'Write a tabletop route check that records map date, observations, and the designated decision-maker.',
  ],
  'emergencies:shelter': [
    'Read usage limits across two candidate shelters', 'One classroom shelter has an occupancy figure but only one model lists meaningful exposure limits.', 'Use manufacturer documentation and approved venue review for the proposed conditions.', 'Infer equivalent exposure limits from the same occupancy.', 'Capacity and environmental ratings are separate.', 'Compare two supplied specifications and list criteria that a qualified lead must verify.',
  ],
  'emergencies:hazard-awareness': [
    'Update a register after conditions change', 'A normally dry observation path becomes unreliable during a fictional field drill.', 'Record the newly observed condition, notify the responsible role, and apply the agreed stop criterion.', 'Treat the original site briefing as sufficient for the rest of the day.', 'A register summarizes conditions and must be reviewed when evidence changes.', 'Create a scenario update log and show who confirms whether the exercise can resume.',
  ],
  'emergencies:mountain-safety': [
    'Compare validity windows, elevation, and location', 'A regional report covers the approach but expires before the time a fictional group would reach higher ground.', 'Identify the uncovered interval and use updated official information for review.', 'Carry the earlier report through the later interval automatically.', 'Forecast products have geographic and temporal limits.', 'Make a forecast information checklist for a tabletop planning session.',
  ],
  'emergencies:open-water-safety': [
    'Separate a general briefing from local operating limits', 'An approved introductory guide describes equipment, while the venue briefing adds restrictions for the day.', 'Record both and defer the operating decision to the qualified venue lead.', 'Assume the general guide overrides local limits.', 'Operating boundaries come from local conditions and supervision as well as general guidance.', 'Compare two sample briefings and mark unresolved decisions for the lead.',
  ],
  'emergencies:disaster-preparedness': [
    'Verify receipt of an accessibility-critical message', 'A drill bulletin reaches a group chat but two people use different channels for accessible updates.', 'Track acknowledgement and route the bulletin through the agreed backup formats.', 'Treat the send time as evidence everybody received it.', 'Delivery, accessibility, and comprehension need separate checks.', 'Create a simulated notification log with acknowledgements and fallback timing.',
  ],
  'emergencies:search-and-rescue': [
    'Reconcile conflicting updates in a tabletop log', 'Two fictional reports describe similar names at different locations.', 'Keep both reports with source, time, and verification status for the scenario coordinator.', 'Overwrite the earlier record as soon as another appears.', 'Chronology and provenance make ambiguous reports easier to reconcile.', 'Design an exercise handoff sheet showing how unresolved reports are tracked.',
  ],
  'production:cinematography': [
    'Connect a detail shot to a recognizable location', 'The project film cuts to a measurement but viewers cannot tell which transect it represents.', 'Add a match through a shared marker or observable transition.', 'Use the clearest close-up without geographic context.', 'A factual sequence needs to connect a detail with its place.', 'Create a four-frame plan including an establishing view and a traceable measurement.',
  ],
  'production:directing': [
    'Replace an abstract note with a playable task', 'A rehearsal keeps missing a change in relationship even after people are told to add energy.', 'Specify what each performer wants from the other and assign an observable beat.', 'Repeat the same note more emphatically.', 'A playable action gives performers a concrete choice and makes the result reviewable.', 'Write a scene objective, two different notes, and a criterion to compare the takes.',
  ],
  'production:editing': [
    'Preserve timing in a nonfiction sequence', 'A fast montage implies a result occurred immediately, but notes show a two-week interval.', 'Use a date or transition that preserves the elapsed time.', 'Keep the implied timing because the edit flows well.', 'Temporal compression should not create a false factual claim.', 'Build a revised cut list with source dates and transitions for the two intervals.',
  ],
  'production:color-grading': [
    'Keep identification colors under a dramatic grade', 'A stylized look makes two species’ field markings harder to distinguish.', 'Maintain a corrected evidence view and check relevant colors under the creative version.', 'Use one heavily styled version for identification and promotion.', 'Different outputs can require different color fidelity.', 'Deliver two versions with reference frames and a note about which view supports identification.',
  ],
  'production:compositing': [
    'Fix floating edges with coherent contact cues', 'A field illustration prop aligns in perspective but appears to float over the ground.', 'Check shadow direction, contact, and foot placement against the reference light.', 'Add an unrelated blur along every edge.', 'Position and contact shadows supply physical relationships the matte alone cannot show.', 'Show an edge inspection and three annotated contact cues.',
  ],
  'production:stagecraft': [
    'Test a scenery move against crew routes', 'A rolling classroom set overlaps a backstage entry during a sound cue.', 'Put large-object and crew movements on a timed, approved path plan.', 'Separate them on the still ground plan but ignore cue timing.', 'Real collisions arise from shared time as well as shared space.', 'Rehearse on paper and revise a movement cue, route, or scene change.',
  ],
  'production:set-prop-design': [
    'Check whether a prop fits its transfer route', 'A mock prop fits its stage footprint but cannot turn past a storage corner.', 'Test the entire route at scale and revise the handling plan or geometry.', 'Approve the prop based on its stage drawing.', 'Offstage handling and turnaround can set the usable dimensions.', 'Make a route overlay with gates, turns, and required review.',
  ],
  'production:lighting': [
    'Design a protected transition between light states', 'The desired fade makes a moving performer briefly difficult to see.', 'Review transition timing and preserve the visible route for the full cue.', 'Test only the two finished states.', 'The audience and performer experience the transition, not only its endpoints.', 'Create a cue timeline and annotate visibility during movement.',
  ],
  'production:practical-effects': [
    'Select an illusion with a simpler rehearsal footprint', 'A real wet-floor concept is impractical for the venue and needed only to suggest rainfall.', 'Compare projected movement, light, and recorded ambience as approved classroom alternatives.', 'Keep the wet-floor concept because the storyboard envisioned it.', 'The intended audience perception can survive a change of medium.', 'Present three low-risk mock alternatives and a timing check for the chosen approach.',
  ],
  'production:live-performance-management': [
    'Recover when a scene change misses standby', 'A rehearsed trigger arrives before the next crew confirms readiness.', 'Follow the agreed hold and confirmation procedure.', 'Advance the next cue to keep the timing sheet exact.', 'Cue dependencies protect orderly operation when timing changes.', 'Write a tabletop recovery path for three affected roles and two later cues.',
  ],
  'composition:instrumental-performance': [
    'Compare intentional rubato with inconsistent timing', 'Two takes end together but their internal phrase timing differs.', 'Annotate phrase-level timing against the musical intention and compare level-matched recordings.', 'Rate only the take with more prominent dynamics.', 'Timing variation can communicate phrasing or unintended instability.', 'Mark beat landmarks on two takes and write the performance decision you would keep.',
  ],
  'composition:vocal-performance': [
    'Use recording evidence to clarify a phrase', 'Listeners hear the words but place emphasis on a different idea than intended.', 'Record a second reading with a changed stress or pause and test comprehension.', 'Raise the volume of the entire piece.', 'Emphasis is relational and depends on where timing, tone, and intensity change.', 'Share a pair of readings with an annotated phrase and a short blind listen.',
  ],
  'composition:songwriting': [
    'Revise a chorus that gives away every verse', 'The chorus explains the entire narrative after one verse, leaving later verses without any development.', 'Give the chorus a focused refrain and let each verse add a concrete change.', 'Repeat the same explanation in all the verses.', 'Variation in evidence and imagery makes repetition acquire meaning.', 'Draft a revised chorus and two verse outlines with a distinct turn in each.',
  ],
  'composition:sound-design': [
    'Distinguish a short cue amid layered ambience', 'Two notification sounds read well alone but become similar beneath a water recording.', 'Test them in context and adjust a distinguishing feature.', 'Listen to them louder on a completely quiet track.', 'Spectral and temporal masking depends on the entire scene.', 'Submit a layered and solo version with an identification test for two listeners.',
  ],
  'composition:recording': [
    'Check what changes when taking sound off-axis', 'A nearby reflective surface colors the recorded voice while the room otherwise stays quiet.', 'Compare position and orientation separately and match playback levels.', 'Apply broad tone correction before testing placement.', 'Direct and reflected sound can change with small shifts in position.', 'Document two diagrams, a test clip from each, and the recording setup you would repeat.',
  ],
  'composition:mixing': [
    'Build an intelligible mix for small speakers', 'Narration stays clear on headphones but loses consonants through a small speaker.', 'Compare the same passage across playback systems and adjust masking around the narration.', 'Judge the final result from headphone width alone.', 'Playback conditions change intelligibility and the audibility of competing sounds.', 'Create a short level-matched reference and list a correction supported by both listening checks.',
  ],
  'composition:narrative-writing': [
    'Make a later consequence traceable to an early decision', 'A project story reaches a resolution that would occur even if the protagonist chose the opposite.', 'Revise the middle beat so the result follows from the documented choice.', 'Add more description to the unchanged outcome.', 'A consequential choice changes what becomes possible later.', 'Draft a decision map, rewrite a transition, and mark how the ending changes.',
  ],
  'composition:scripts': [
    'Carry source uncertainty without an exposition speech', 'A draft has two experts explain to each other which survey values remain uncertain.', 'Give the uncertainty a visible consequence and let dialogue serve a real disagreement.', 'Add another character to repeat the explanation.', 'Dialogue becomes more persuasive when it serves the scene and preserves the evidence.', 'Write an alternate scene with one prop, one explicit unresolved fact, and an observable turn.',
  ],
  'composition:poetry': [
    'Revise rhythm with a controlled read-aloud test', 'Two versions differ in punctuation, stress, and line length, so feedback cannot identify what improved.', 'Change one rhythmic decision and read both versions aloud.', 'Revise every element again before comparison.', 'A controlled revision makes a reader’s response easier to interpret.', 'Prepare an annotated rhythm pair and describe how the change affects pace or emphasis.',
  ],
  'composition:folklore': [
    'Reconstruct the relationship between two retellings', 'A printed version and a web version attribute the same tale to different collectors but have identical wording.', 'Trace the publication chain and preserve open attribution questions.', 'Treat both as independent evidence because their publishers differ.', 'A reused text may have the same underlying source.', 'Create a transmission diagram and a source note that preserves uncertainty.',
  ],
  'composition:publishing': [
    'Handle a permission gap near publication', 'A photo shows the article’s main observation, but its reuse agreement does not cover the intended release.', 'Request clarification or prepare a permitted substitute with an accurate caption.', 'Treat research access as permission to republish.', 'Permission is bounded by intended use and may differ between readers and media.', 'Assemble two publication packages, one with the cleared material and one with a documented substitution.',
  ],
};
