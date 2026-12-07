import {useId} from 'react';
import {Aperture, Bird, Camera, Droplet, Fish, Map, Mic, Mountain, Navigation, PawPrint, Radar, Radio, Satellite, ScanLine, Trees, Turtle, Waves} from 'lucide-react';
import {referenceById} from './archive-reference-catalog';
import photoCredits from '../public/archive-photos/credits.json';

type PhotoCredit={file:string;caption:string;source:string;credit?:string;license:string;licenseUrl?:string};
const photos:Record<string,PhotoCredit>=photoCredits;
const photoUrl=(photo:PhotoCredit)=>import.meta.env.BASE_URL+'archive-photos/'+photo.file;

export function ArchivePhotoCredit({id}:{id:string}) {
  const photo=photos[id];
  if (!photo) return null;
  return <>{photo.caption} · <a href={photo.source} target="_blank" rel="noreferrer">{photo.credit || 'Image source'}</a>
    {' · '}{photo.licenseUrl?<a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>:photo.license}</>;
}

export function ArchiveEntryPhoto({id}:{id:string}) {
  const photo=photos[id];
  if (!photo) return null;
  return <figure className="ar-entry-photo">
    <img src={photoUrl(photo)} alt={photo.caption} loading="lazy" decoding="async"/>
    <figcaption><ArchivePhotoCredit id={id}/></figcaption>
  </figure>;
}

const referenceIcons:Record<string,typeof Camera>={
  'SP-008':Fish,'SP-009':Waves,'SP-010':Turtle,'SP-014':Bird,
  'RG-001':Trees,'RG-002':Droplet,'RG-003':Mountain,'RG-004':Waves,'RG-005':Waves,'RG-006':Trees,
  'RG-007':Trees,'RG-008':Droplet,'RG-009':Mountain,'RG-010':Mountain,'RG-011':Waves,'RG-012':Droplet,
  'TL-001':Camera,'TL-002':Mic,'TL-003':ScanLine,'TL-004':Navigation,'TL-005':Map,'TL-006':Satellite,
  'TL-007':Satellite,'TL-008':Radar,'TL-009':Droplet,'TL-010':Radar,'TL-011':Radio,'TL-012':Aperture,
};
/** Original schematic illustrations, not photographs or measured specimens. */
export function ArchiveRecordArt({id,className=''}:{id:string;className?:string}){
 const uid=useId().replace(/:/g,''),fill=`url(#${uid}-shell)`,water=`url(#${uid}-water)`;
 const photo=photos[id];
 if (photo) return <img className={'ar-object ar-record-photo '+className} src={photoUrl(photo)} alt="" loading="lazy" decoding="async"/>;
 const reference=referenceById.get(id);
 if (reference) {
   const Icon=referenceIcons[id] ?? PawPrint;
   return <span className={'ar-object ar-reference-art '+className} data-category={reference.category} aria-hidden="true"><Icon strokeWidth={1.2}/></span>;
 }
 return <svg className={'ar-object '+className} viewBox="0 0 400 270" aria-hidden="true"><defs><linearGradient id={uid+'-shell'} x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#d9e7ab"/><stop offset=".45" stopColor="#85aaa0"/><stop offset="1" stopColor="#244c50"/></linearGradient><linearGradient id={uid+'-water'} x2="0" y2="1"><stop stopColor="#9ecfc7"/><stop offset="1" stopColor="#315e68"/></linearGradient><radialGradient id={uid+'-shadow'}><stop stopColor="#102c34" stopOpacity=".35"/><stop offset="1" stopColor="#102c34" stopOpacity="0"/></radialGradient></defs><ellipse cx="200" cy="235" rx="150" ry="22" fill={`url(#${uid}-shadow)`}/>
 {id==='SP-001'?<g stroke="#375c62" strokeWidth="4" strokeLinejoin="round"><g fill="none" stroke="#73aeb4" strokeWidth="9">{[-1,1].map(s=><g key={s} transform={`translate(200 135) scale(${s} 1)`}><path d="M60 5 112 32 137 77M67 20 102 56 96 88M60 32 72 68 55 91M61 -12 116 -36 143 -13"/></g>)}</g><path d="M101 119 132 93Q200 58 267 93L298 119 280 136Q262 190 200 192 132 190 115 136Z" fill={fill}/><path d="M136 118Q200 91 263 118M140 137Q200 115 257 137" fill="none" stroke="#d1e7c5" strokeWidth="2"/><g fill={fill}><path d="M108 117 77 103 53 54 35 71 51 112 92 143Z"/><path d="M51 62 64 34 81 62 70 82Z"/><path d="M292 117 323 103 347 54 365 71 349 112 308 143Z"/><path d="M349 62 336 34 319 62 330 82Z"/></g><path d="M166 87 160 70M233 87 240 70"/><circle cx="159" cy="68" r="5" fill="#1c3339"/><circle cx="241" cy="68" r="5" fill="#1c3339"/>{[0,1,2,3,4].map(i=><circle key={i} cx={157+i*21} cy={147+(i%2)*7} r="2" fill="#e6e3b9" stroke="none"/>)}</g>
 :id==='SP-002'?<g transform="rotate(-18 200 135)"><path d="M115 173Q95 72 183 36 265 19 302 110 338 186 232 224 153 236 115 173Z" fill={fill} stroke="#4d6863" strokeWidth="5"/>{[0,1,2,3,4,5,6].map(i=><path key={i} d={`M${136+i*13} ${186+i*3}Q${103+i*18} ${111-i*3} ${192+i*10} ${49+i*9}`} fill="none" stroke={i%2?'#d9dbc2':'#547f77'} strokeWidth="5"/>)}<path d="M135 180Q153 102 252 67 310 118 266 171 206 225 135 180Z" fill="#ebe3ce" stroke="#78918a" strokeWidth="4"/><path d="M163 168Q157 119 231 97 270 117 250 151 211 182 163 168Z" fill="#c8c1a5"/><ellipse cx="208" cy="142" rx="22" ry="17" fill="#e1d3b5"/></g>
 :id.startsWith('HB')?<g><path d="M42 219Q112 191 204 214T363 219L361 237H40Z" fill="#8d9980"/>{Array.from({length:13},(_,i)=>{const x=60+i*23,off=id==='HB-002'?16:0;return <g key={i}><path d={`M${x} 225Q${x-28} ${130+i%3*20} ${x+off-10} ${45+i%4*21}Q${x+25} ${145+i%2*30} ${x+4} 225Z`} fill={i%2?'#779d66':'#3c786c'}/><path d={`M${x} 220Q${x+10} 150 ${x+35} ${100+i%3*23}Q${x+25} 177 ${x+4} 223Z`} fill="#a9bf7f"/></g>})}<path d="M47 77Q120 57 190 77T353 73M31 98Q113 81 179 98T365 91" fill="none" stroke="#acd0c2" strokeWidth="2" opacity=".6"/></g>
 :<g><path d="M34 221Q84 197 133 221T232 221T362 221" fill="none" stroke="#76a5ad" strokeWidth="5"/><path d="M82 167H322V182H82Z" fill="#798d81"/><path d="M102 180V234M299 180V234" stroke="#799b8d" strokeWidth="12"/><path d="M191 166V59" stroke="#47676b" strokeWidth="9"/><path d="M128 96H251L231 137H111Z" fill={water} stroke="#d3e6d8" strokeWidth="3"/><path d="M150 96 135 137M179 96 163 137M210 96 191 137M122 114H241" stroke="#bddfd0" strokeWidth="2"/><rect x="202" y="133" width="40" height="32" rx="3" fill="#bac6af"/><path d="M220 133V62M211 60H230" stroke="#6f8c8e" strokeWidth="4"/><path d="M192 57V35M181 38H203" stroke="#839e93" strokeWidth="4"/><path d="M255 57q25 18 0 37M266 43q43 33 0 65" fill="none" stroke="#a3c2a0" strokeWidth="3"/><circle cx="220" cy="150" r="5" fill="#2a6267"/>{id==='AS-002'&&<path d="M65 167V135H106V167" fill="#b1c19e" stroke="#698a79" strokeWidth="3"/>}</g>}
 </svg>
}
