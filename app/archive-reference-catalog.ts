import catalog from '../public/reference/igloo-complete/labyrinth-archive-catalog.json';
import type {BayRecord} from './chesapeake-data';

export type ArchiveReference = {
  id:string;
  category:'species'|'region'|'item';
  name:string;
  subtitle:string;
  scope:string;
  tag:string;
  status?:string;
  overview:string;
  context:string;
  related:string[];
  source:string;
  sourceName:string;
  location?:[latitude:number,longitude:number];
};

export const referenceCatalog=catalog as ArchiveReference[];
export const referenceById=new Map(referenceCatalog.map(record=>[record.id,record]));
const types={species:'Species',region:'Habitat',item:'Asset'} as const;

const referenceRecords:BayRecord[]=referenceCatalog.map(reference=>({
  id:reference.id,
  name:reference.name,
  latin:reference.subtitle,
  area:reference.scope,
  type:types[reference.category],
  tag:reference.tag,
  primary:'',
  lat:reference.location?.[0] ?? 0,
  lon:reference.location?.[1] ?? 0,
  links:reference.related,
  desc:reference.overview,
  note:reference.context,
  source:reference.source,
  status:reference.status ?? (reference.category==='region'?'Region':'Conservation tool'),
  metric:'', unit:'', trend:[], metrics:[], observation:undefined, stationMetadata:undefined,
  reference,
}));

export function withArchiveReferences(records:BayRecord[]) {
  return [...records,...referenceRecords];
}
