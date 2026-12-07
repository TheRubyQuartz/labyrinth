import {useEffect,useId,useMemo,useRef,useState} from 'react';
import {ArrowRight,Focus,Minus,Plus,RotateCcw,SlidersHorizontal,X} from 'lucide-react';
import type {BayRecord} from './chesapeake-data';
import './archive-connections.css';

const width=960;
const height=610;
const initialView={x:0,y:0,scale:1};
const categories=[
  {type:'Species',label:'Species',color:'#8bd4ff',center:[400,177]},
  {type:'Habitat',label:'Regions',color:'#80e3c7',center:[243,410]},
  {type:'Asset',label:'Tools',color:'#bdadff',center:[717,400]},
];

type Point={x:number;y:number};
type GraphNode=Point & {record:BayRecord; color:string; radius:number; target:Point};
type Edge={source:number;target:number;reciprocal:boolean};
type Graph={nodes:GraphNode[];edges:Edge[];neighbors:number[][]};
const forceDefaults={Center:25,Repulsion:55,'Link strength':57,'Link distance':104};
const displayDefaults={Labels:142,'Node size':100,'Link width':100};
const groupColors=['#f7c674','#f4a4c1','#a5e887','#b0a4ff'];
type ColorGroup={id:number;color:string;query:string};

function connections(records:BayRecord[],forces:typeof forceDefaults):Graph {
  const indices=new Map(records.map((record,index)=>[record.id,index]));
  const neighbors:number[][]=records.map(()=>[]);
  const edges:Edge[]=[];
  records.forEach((record,source)=>{
    record.links.forEach(id=>{
      const target=indices.get(id);
      if (target===undefined || source===target || neighbors[source].includes(target)) return;
      edges.push({source,target,reciprocal:records[target].links.includes(record.id)});
      neighbors[source].push(target);
      neighbors[target].push(source);
    });
  });
  const counts=new Map<string,number>();
  const nodes=records.map((record,index)=>{
    const category=categories.find(item=>item.type===record.type) ?? categories[0];
    const offset=counts.get(record.type) ?? 0;
    counts.set(record.type,offset+1);
    const angle=offset*2.39996;
    const distance=24+Math.sqrt(offset)*47;
    const target={x:category.center[0],y:category.center[1]};
    return {
      x:target.x+Math.cos(angle)*distance*1.24,
      y:target.y+Math.sin(angle)*distance,
      target,record,color:category.color,radius:7+Math.sqrt(neighbors[index].length)*2.4,
    };
  });

  for (let step=0;step<135;step++) {
    const cooling=1-step/160;
    const vectors=nodes.map(node=>({x:(node.target.x-node.x)*forces.Center/1000,y:(node.target.y-node.y)*forces.Center/1000}));
    nodes.forEach((node,index)=>{
      for (let next=index+1;next<nodes.length;next++) {
        const other=nodes[next];
        const x=node.x-other.x,y=node.y-other.y;
        const distance=Math.max(8,Math.hypot(x,y));
        const repulsion=forces.Repulsion*50/(distance*distance);
        vectors[index].x+=x*repulsion;
        vectors[index].y+=y*repulsion;
        vectors[next].x-=x*repulsion;
        vectors[next].y-=y*repulsion;
      }
    });
    edges.forEach(({source,target})=>{
      const a=nodes[source],b=nodes[target];
      const x=b.x-a.x,y=b.y-a.y,distance=Math.max(1,Math.hypot(x,y));
      const spring=(distance-forces['Link distance'])/distance*forces['Link strength']/1000;
      vectors[source].x+=x*spring;
      vectors[source].y+=y*spring;
      vectors[target].x-=x*spring;
      vectors[target].y-=y*spring;
    });
    nodes.forEach((node,index)=>{
      node.x=Math.max(66,Math.min(width-66,node.x+vectors[index].x*cooling));
      node.y=Math.max(38,Math.min(height-43,node.y+vectors[index].y*cooling));
    });
  }
  return {nodes,edges,neighbors};
}

function nearby(graph:Graph, id:string, depth:number) {
  const index=graph.nodes.findIndex(node=>node.record.id===id);
  if (index<0) return null;
  const visible=new Set([index]);
  let frontier=[index];
  for (let level=0;level<depth;level++){
    frontier=frontier.flatMap(node=>graph.neighbors[node]).filter(node=>{
      if (visible.has(node)) return false;
      visible.add(node);
      return true;
    });
  }
  return visible;
}

export function ArchiveConnections({records,onPreview,onOpen,initialFocus}: {
  records:BayRecord[]; onPreview:(record:BayRecord)=>void; onOpen:(record:BayRecord)=>void;initialFocus?:string;
}) {
  const [forces,setForces]=useState(forceDefaults);
  const [appearance,setAppearance]=useState(displayDefaults);
  const graph=useMemo(()=>connections(records,forces),[records,forces]);
  const [settings,setSettings]=useState(false);
  const [arrows,setArrows]=useState(false);
  const [colors,setColors]=useState(true);
  const [groups,setGroups]=useState<ColorGroup[]>([]);
  const nextGroup=useRef(0);
  const [positions,setPositions]=useState<Record<string,Point>>({});
  const marker=useId().replace(/:/g,'')+'-arrow';
  const [hover,setHover]=useState<string>();
  const [chosen,setChosen]=useState<string>();
  const [focus,setFocus]=useState(initialFocus);
  const [depth,setDepth]=useState(1);
  const [isolated,setIsolated]=useState(true);
  const [view,setView]=useState(initialView);
  const [dragging,setDragging]=useState(false);
  const svg=useRef<SVGSVGElement>(null);
  const menu=useRef<HTMLDivElement>(null);
  const menuOrigin=useRef<SVGGElement|null>(null);
  const drag=useRef<{start:Point;origin:Point;id?:string;moved?:boolean}|undefined>(undefined);
  const ignoreClick=useRef(false);
  const selected=graph.nodes.find(node=>node.record.id===chosen);
  const local=useMemo(()=>focus?nearby(graph,focus,depth):null,[focus,graph,depth]);
  const display=(index:number)=> (!local||local.has(index)) && (isolated||graph.neighbors[index].length>0);
  const hovered=graph.nodes.findIndex(node=>node.record.id===hover);
  const highlighted=hovered>=0?hovered:(selected?graph.nodes.indexOf(selected):undefined);
  const visibleCount=graph.nodes.filter((_,index)=>display(index)).length;
  const pointFor=(node:GraphNode)=>positions[node.record.id] ?? node;
  const radiusFor=(node:GraphNode)=>node.radius*appearance['Node size']/100;
  function colorFor(node:GraphNode) {
    const {record}=node;
    const words=[record.name,record.latin,record.area,record.tag,record.reference?.status].join(' ').toLowerCase();
    const group=groups.find(item=>item.query.trim()&&words.includes(item.query.trim().toLowerCase()));
    return group?.color ?? (colors?node.color:'#a6c6d9');
  }

  useEffect(()=>{
    if (chosen) menu.current?.querySelector('button')?.focus();
  },[chosen]);

  function closeMenu(restore=false) {
    setChosen(undefined);
    if (restore) menuOrigin.current?.focus();
  }

  function resetSettings() {
    setForces(forceDefaults);
    setAppearance(displayDefaults);
    setArrows(false);
    setColors(true);
    setGroups([]);
    setIsolated(true);
    setPositions({});
  }

  function zoom(multiplier:number, point:Point={x:width/2,y:height/2}) {
    setView(previous=>{
      const scale=Math.max(.55,Math.min(3,previous.scale*multiplier));
      const ratio=scale/previous.scale;
      return {scale,x:point.x-(point.x-previous.x)*ratio,y:point.y-(point.y-previous.y)*ratio};
    });
  }

  function position(x:number,y:number) {
    const transform=svg.current?.getScreenCTM();
    if (!transform) return {x,y};
    const point=new DOMPoint(x,y).matrixTransform(transform.inverse());
    return {x:point.x,y:point.y};
  }

  useEffect(()=>{
    const element=svg.current;
    if (!element) return;
    function wheel(event:WheelEvent) {
      event.preventDefault();
      zoom(event.deltaY<0?1.12:1/1.12,position(event.clientX,event.clientY));
    }
    element.addEventListener('wheel',wheel,{passive:false});
    return ()=>element.removeEventListener('wheel',wheel);
  },[]);

  return <section className="ar-graph" aria-label="Archive connections graph">
    <div className="ar-graph-toolbar">
      <div className="ar-graph-legend">{colors&&categories.map(category=><span key={category.type}>
        <i style={{background:category.color}}/>{category.label}
      </span>)}{groups.filter(group=>group.query.trim()).map(group=><span key={group.id}>
        <i style={{background:group.color}}/>{group.query}
      </span>)}</div>
      <div className="ar-graph-controls">
        {local && <><button type="button" onClick={()=>{setFocus(undefined);setView(initialView)}}>Full graph</button>
          <label>Depth <input type="range" min={1} max={5} value={depth} onChange={event=>setDepth(Number(event.target.value))}/><output>{depth}</output></label></>}
        <button type="button" aria-label="Zoom out" onClick={()=>zoom(1/1.22)}><Minus size={17}/></button>
        <button type="button" aria-label="Zoom in" onClick={()=>zoom(1.22)}><Plus size={17}/></button>
        <button type="button" aria-label="Reset graph view" onClick={()=>{setView(initialView);setPositions({});closeMenu()}}><RotateCcw size={17}/></button>
        <button type="button" aria-label="Graph settings" aria-expanded={settings} onClick={()=>{setSettings(value=>!value);closeMenu()}}><SlidersHorizontal size={17}/></button>
      </div>
    </div>
    <div className="ar-graph-stage" style={{'--graph-link-width':appearance['Link width']/100} as React.CSSProperties}>
      <svg ref={svg} viewBox={`0 0 ${width} ${height}`} aria-label="Drag to pan, or use the arrow keys. Use plus and minus to zoom." tabIndex={0}
        data-dragging={dragging}
        onKeyDown={event=>{
          const moves:Record<string,Point>={ArrowLeft:{x:30,y:0},ArrowRight:{x:-30,y:0},ArrowUp:{x:0,y:30},ArrowDown:{x:0,y:-30}};
          if (event.key==='+' || event.key==='=') {event.preventDefault();zoom(1.22);}
          else if (event.key==='-') {event.preventDefault();zoom(1/1.22);}
          else if (event.key==='Escape') {closeMenu(true);setSettings(false);}
          else if (moves[event.key]) {
            event.preventDefault();
            const move=moves[event.key];
            const speed=event.shiftKey?3:1;
            setView(previous=>({...previous,x:previous.x+move.x*speed,y:previous.y+move.y*speed}));
          }
        }}
        onPointerDown={event=>{
          if (event.button!==0 || (event.target as Element).closest('[data-graph-node]')) return;
          closeMenu();
          ignoreClick.current=false;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current={start:position(event.clientX,event.clientY),origin:{x:view.x,y:view.y}};
          setDragging(true);
        }}
        onPointerMove={event=>{
          const active=drag.current;
          if (!active) return;
          const next=position(event.clientX,event.clientY);
          const x=next.x-active.start.x,y=next.y-active.start.y;
          if (active.id) {
            if (!active.moved && Math.hypot(x,y)<4) return;
            active.moved=true;
            setDragging(true);
            setPositions(previous=>({...previous,[active.id!]:{x:active.origin.x+x/view.scale,y:active.origin.y+y/view.scale}}));
          } else {
            setView(previous=>({...previous,x:active.origin.x+x,y:active.origin.y+y}));
          }
        }}
        onLostPointerCapture={()=>{ignoreClick.current=Boolean(drag.current?.moved);drag.current=undefined;setDragging(false);}}>
        <defs>
          <marker id={marker} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#a9d9ef"/>
          </marker>
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
          {graph.edges.filter(edge=>display(edge.source)&&display(edge.target)).map(edge=>{
            const from=graph.nodes[edge.source],to=graph.nodes[edge.target];
            const active=highlighted===edge.source || highlighted===edge.target;
            const start=pointFor(from),end=pointFor(to);
            const dx=end.x-start.x,dy=end.y-start.y,distance=Math.max(1,Math.hypot(dx,dy));
            const startPadding=Math.min(distance/2,radiusFor(from)+2),endPadding=Math.min(distance/2,radiusFor(to)+2);
            const arrow=arrows && distance>startPadding+endPadding+6?`url(#${marker})`:undefined;
            return <line key={from.record.id+'-'+to.record.id}
              x1={start.x+dx/distance*startPadding} y1={start.y+dy/distance*startPadding}
              x2={end.x-dx/distance*endPadding} y2={end.y-dy/distance*endPadding}
              markerStart={edge.reciprocal?arrow:undefined} markerEnd={arrow}
              data-active={active} data-faded={highlighted!==undefined&&!active}/>;
          })}
          {graph.nodes.map((node,index)=>{
            if (!display(index)) return null;
            const connected=highlighted===index || (highlighted!==undefined && graph.neighbors[highlighted].includes(index));
            const showLabel=visibleCount<=15 || connected || view.scale>=appearance.Labels/100;
            const point=pointFor(node),radius=radiusFor(node);
            function actions(element:SVGGElement) {menuOrigin.current=element;setSettings(false);setChosen(node.record.id);}
            return <g key={node.record.id} data-graph-node="" data-faded={highlighted!==undefined&&!connected}
              role="button" tabIndex={0} aria-label={node.record.name}
              aria-haspopup="true" aria-expanded={chosen===node.record.id}
              onClick={()=>{if (!ignoreClick.current && !drag.current?.moved) onOpen(node.record);}}
              onContextMenu={event=>{event.preventDefault();actions(event.currentTarget);}}
              onPointerDown={event=>{
                if (event.button!==0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                ignoreClick.current=false;
                drag.current={id:node.record.id,start:position(event.clientX,event.clientY),origin:point};
              }}
              onPointerEnter={()=>setHover(node.record.id)} onPointerLeave={()=>setHover(undefined)}
              onFocus={()=>setHover(node.record.id)} onBlur={()=>setHover(undefined)}
              onKeyDown={event=>{
                if (event.key==='ContextMenu' || (event.shiftKey && event.key==='F10')) {event.preventDefault();actions(event.currentTarget);}
                else if (event.key==='Enter' || event.key===' ') {event.preventDefault();onOpen(node.record);}
              }}>
              <title>{node.record.name}</title>
              <circle cx={point.x} cy={point.y} r={radius+7} fill="transparent"/>
              <circle className="ar-graph-dot" cx={point.x} cy={point.y} r={radius} fill={colorFor(node)}/>
              <text x={point.x} y={point.y+radius+13} textAnchor="middle" data-shown={showLabel}>{node.record.name}</text>
            </g>;
          })}
        </g>
      </svg>
      {!visibleCount && <p className="ar-graph-empty">No entries match these filters.</p>}
      {settings && <aside className="ar-graph-settings" aria-label="Graph settings">
        <div><strong>Graph settings</strong><button aria-label="Close graph settings" onClick={()=>setSettings(false)}><X size={16}/></button></div>
        <fieldset><legend>Filters</legend>
          <label>Show isolated entries <input type="checkbox" checked={isolated} onChange={event=>setIsolated(event.target.checked)}/></label>
          <label>Color by entry type <input type="checkbox" checked={colors} onChange={event=>setColors(event.target.checked)}/></label>
        </fieldset>
        <fieldset><legend>Color groups</legend>
          {groups.map((group,index)=><div className="ar-graph-group" key={group.id}>
            <input type="color" aria-label={'Group '+(index+1)+' color'} value={group.color}
              onChange={event=>setGroups(value=>value.map(item=>item.id===group.id?{...item,color:event.target.value}:item))}/>
            <input type="search" aria-label={'Group '+(index+1)+' search'} value={group.query} placeholder="Entry, place or topic"
              onChange={event=>setGroups(value=>value.map(item=>item.id===group.id?{...item,query:event.target.value}:item))}/>
            <button type="button" aria-label={'Remove group '+(index+1)} onClick={()=>setGroups(value=>value.filter(item=>item.id!==group.id))}><X size={14}/></button>
          </div>)}
          <button type="button" onClick={()=>{
            const id=nextGroup.current++;
            setGroups(value=>[...value,{id,color:groupColors[id%groupColors.length],query:''}]);
          }}>Add color group</button>
        </fieldset>
        <fieldset><legend>Display</legend>
          <label>Link arrows <input type="checkbox" checked={arrows} onChange={event=>setArrows(event.target.checked)}/></label>
          {(Object.keys(displayDefaults) as (keyof typeof displayDefaults)[]).map(key=><label key={key}>{key}
            <input type="range" min={key==='Labels'?55:50} max={key==='Labels'?300:200} value={appearance[key]}
              onChange={event=>setAppearance(value=>({...value,[key]:Number(event.target.value)}))}/>
          </label>)}
        </fieldset>
        <fieldset><legend>Forces</legend>
          {(Object.keys(forceDefaults) as (keyof typeof forceDefaults)[]).map(key=><label key={key}>{key}
            <input type="range" min={key==='Link distance'?35:5} max={key==='Link distance'?190:100} value={forces[key]}
              onChange={event=>{setPositions({});setForces(value=>({...value,[key]:Number(event.target.value)}));}}/>
          </label>)}
        </fieldset>
        <button type="button" onClick={resetSettings}>Restore defaults</button>
      </aside>}
      {selected && <div className="ar-graph-settings ar-graph-actions" ref={menu} aria-label={selected.record.name+' actions'}
        onKeyDown={event=>{if (event.key==='Escape') closeMenu(true);}}>
        <div><strong>{selected.record.name}</strong><button aria-label="Close entry actions" onClick={()=>closeMenu(true)}><X size={16}/></button></div>
        <button type="button" onClick={()=>onOpen(selected.record)}>Open entry <ArrowRight size={16}/></button>
        <button type="button" onClick={()=>onPreview(selected.record)}>Preview entry</button>
        <button type="button" onClick={()=>{setFocus(selected.record.id);setDepth(1);setView(initialView);closeMenu(true)}}><Focus size={16}/> Local graph</button>
      </div>}
    </div>
    <div className="ar-graph-summary">
      <span>{visibleCount} {visibleCount===1?'entry':'entries'}{focus && local?' · '+graph.nodes.find(node=>node.record.id===focus)?.record.name:''}</span>
      <span>Right-click or Shift+F10 for entry actions</span>
    </div>
  </section>;
}
