const archiveCategories = [
  ['species','Find a species'],
  ['region','Find a region'],
  ['item','Find a tool'],
];

function searchMatches(places, category, query, project) {
  const term = query.trim().toLowerCase();
  const linked = new Set(project?.archiveEntries?.map(entry => entry.id));
  return places.filter(place => (place.category || 'region') === category
    && [place.name, place.kind, place.region, place.organization].filter(Boolean).join(' ').toLowerCase().includes(term))
    .sort((a,b) => Number(linked.has(b.entry)) - Number(linked.has(a.entry)));
}

const locationNames = {
  'SP-001':'Chesapeake Bay',
  'SP-002':'Harris Creek, Chesapeake Bay',
  'HB-001':'Tangier Sound, Chesapeake Bay',
  'HB-002':'Choptank River mouth, Chesapeake Bay',
  'AS-001':'Cambridge, Choptank River',
  'AS-002':'Solomons Island, Patuxent River',
};

const entrySummaries = {
  'SP-001':'Blue crab biology, habitat and population records.',
  'SP-002':'Oyster biology, reef habitat and recruitment records.',
  'HB-001':'Underwater grass surveys and habitat records for Tangier Sound.',
  'HB-002':'Underwater grass surveys and habitat records for the Choptank River mouth.',
  'AS-001':'Water temperature, water level and historical observations from Cambridge.',
  'AS-002':'Water temperature, water level and historical observations from Solomons Island.',
};

export function archiveFinderTools({element, button, destination, places, archivePhotos}) {
  function fillResults(container, category, query, project, select) {
    const results = searchMatches(places, category, query, project);
    container.replaceChildren(...results.map(place => {
      const option = button(place.name, () => select(place));
      option.dataset.category = place.category || category;
      if (place.region && category === 'project') option.append(element('small', 'lab-project-region', place.region));
      return option;
    }));
    if (!results.length) container.append(element('p', '', 'No matching results.'));
    return results;
  }

  function overview(container, place, {project, onClose, onLocation}) {
    const category = place.category || 'region';
    container.dataset.category = category;
    container.setAttribute('aria-label', place.name + ' overview');
    container.replaceChildren();
    const photo = archivePhotos[place.entry];
    if (photo) {
      const art = element('img', 'lab-entry-card-art');
      art.src = new URL('../../archive-photos/' + photo.file, import.meta.url).href;
      art.alt = photo.caption;
      const credit = element('a','lab-ice-photo-credit',photo.credit || 'Image source');
      credit.href=photo.source;
      credit.target='_blank';
      credit.rel='noreferrer';
      container.append(art,credit);
    }
    const heading = element('h3', '', place.name);
    const coordinates = element('p', 'lab-entry-card-summary', entrySummaries[place.entry] || place.text || place.kind);
    container.append(heading, coordinates);
    const actions = element('div', 'lab-finder-card-actions');
    if (place.entry) {
      const link = element('a', 'lab-finder-overview-link', 'Open overview');
      link.href = destination({entry:place.entry, ...(project ? {journey:project.id} : {})},
        place.entry === 'SP-001' ? 'crab-category-overview' : '');
      link.target = '_top';
      actions.append(link);
    }
    if (Number.isFinite(place.lat) && Number.isFinite(place.lon)) {
      const map = button('→', onLocation);
      map.setAttribute('aria-label','Show location of ' + place.name);
      map.title = 'Show location';
      map.className = 'lab-finder-arrow';
      actions.append(map);
    }
    const back = button('‹', onClose);
    back.setAttribute('aria-label','Back to entries');
    actions.prepend(back);
    container.append(actions);
    return actions.querySelector('.lab-finder-arrow') || back;
  }

  function location(container, place, {onBack, onGlobe}) {
    container.setAttribute('aria-label', place.name + ' location');
    const placeName = locationNames[place.entry] || place.name;
    const map = element('div', 'lab-entry-location-map');
    map.setAttribute('role', 'img');
    map.setAttribute('aria-label', 'Map centered on ' + placeName);
    const longitude = (place.lon + 180) / 360;
    const latitude = (90 - place.lat) / 180;
    const scale = place.entry && !place.reference ? 28 : 12;
    map.style.backgroundSize = scale * 100 + '% auto';
    map.style.backgroundPosition = ((longitude * scale - .5) / (scale - 1) * 100) + '% '
      + ((latitude * scale - .5) / (scale - 1) * 100) + '%';
    map.style.backgroundImage = 'url("' + new URL('./assets/images/earth/earth_day_4096.jpg', import.meta.url).href + '")';
    map.append(element('i', 'lab-location-marker'));
    const coordinates = Math.abs(place.lat).toFixed(3) + '° ' + (place.lat < 0 ? 'S' : 'N') + ' · '
      + Math.abs(place.lon).toFixed(3) + '° ' + (place.lon < 0 ? 'W' : 'E');
    const back = button('←', onBack);
    back.setAttribute('aria-label', 'Back to ' + place.name + ' overview');
    back.title = 'Back to overview';
    back.className = 'lab-finder-arrow';
    const globe = button('Find on globe', onGlobe);
    const actions = element('div', 'lab-finder-card-actions');
    actions.append(back, globe);
    container.replaceChildren(element('h3','',placeName),map,element('p','lab-entry-card-meta',place.reference?'Approximate regional location':coordinates),
      actions);
    return back;
  }

  return {categories:archiveCategories, matches:(category,query,project)=>searchMatches(places,category,query,project), fillResults, overview, location};
}
