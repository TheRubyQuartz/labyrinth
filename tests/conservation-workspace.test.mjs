import {test} from 'node:test';
import assert from 'node:assert/strict';
import {scenarios,initialInputs,evaluate,normalizeInputs,decodeWorkspace,emptyWorkspace,exportWorkspace} from '../app/conservation-workspace.ts';
test('an over-budget plan never passes a scenario, even when all tasks are covered',()=>{
 for(const s of scenarios){const x=initialInputs(s);x.units=s.actions.map(a=>a.target);x.budget=1;const r=evaluate(s,x);assert.equal(r.coverage,100);assert.equal(r.complete,false);assert.ok(r.remaining<0);assert.ok(r.gaps.some(g=>g.includes('funding')))}
});
test('disruption changes available coverage without claiming a change in biological outcomes',()=>{
 const s=scenarios[0],x=initialInputs(s);x.units=s.actions.map(a=>a.target);x.disruption=25;
 const r=evaluate(s,x);assert.equal(r.coverage,100);assert.equal(r.scheduledCoverage,75);assert.equal(r.complete,false);
 x.disruption=0;assert.equal(evaluate(s,x).complete,true);
});
test('invalid stored numbers cannot produce NaN or negative work allocations',()=>{
 const s=scenarios[0],x=normalizeInputs(s,{budget:NaN,disruption:Infinity,units:[-5,100000,null],costs:[-1,NaN,Infinity]});
 const r=evaluate(s,x);assert.equal(x.units[0],0);assert.ok(x.units[1]<=s.actions[1].target*2);assert.ok(Number.isFinite(r.cost));assert.ok(r.cost>=0);
});
test('corrupt and older storage recover to a usable empty workspace',()=>{
 for(const raw of ['{','null','[]','{"version":99}'])assert.deepEqual(decodeWorkspace(raw),emptyWorkspace());
});
test('exports round-trip linked projects, profile and scientific notes',()=>{
 const w=emptyWorkspace();w.notebook='Hypothesis: test the scheduling assumption.';w.profile.name='Researcher';
 w.runs=[{id:'run-1',scenarioId:'water',name:'Pilot',created:'2026-11-30',inputs:initialInputs(scenarios[2])}];
 w.projects=[{id:'project-1',title:'Monitoring pilot',description:'Compare schedules',focus:'Monitoring',needs:'Review',stage:'Planned',steps:[true,false,false],runId:'run-1'}];
 assert.deepEqual(decodeWorkspace(exportWorkspace(w)),w);
});
test('malformed projects and dangling run links are removed without losing valid notes',()=>{
 const w=decodeWorkspace(JSON.stringify({version:1,notebook:'Keep this',projects:[null,{id:'p',title:'Real draft',runId:'missing',steps:[true,'true',1]}]}));
 assert.equal(w.notebook,'Keep this');assert.equal(w.projects.length,1);assert.equal(w.projects[0].runId,undefined);assert.deepEqual(w.projects[0].steps,[true,false,false]);
});
import {safeMediaUrl,parseNetwork,freshNetwork,simulate,defaultSimulation} from '../app/network-model.ts';
test('social media links reject scripts, plaintext URLs and embedded credentials',()=>{
 for(const url of ['javascript:alert(1)','http://example.com/a.mp4','https://user:secret@example.com/a.jpg','not a url'])assert.equal(safeMediaUrl(url),'');
 assert.equal(safeMediaUrl('https://example.com/a.mp4'),'https://example.com/a.mp4');
});
test('network storage does not permit impersonating the example profiles',()=>{
 const n=parseNetwork(JSON.stringify({...freshNetwork(),posts:[{id:'x',author:'coastal-lab',text:'pretend'},{id:'y',author:'me',text:'my post',photos:['javascript:alert(1)']}]}));
 assert.equal(n.posts.length,1);assert.equal(n.posts[0].author,'me');assert.deepEqual(n.posts[0].photos,[]);
});
test('simulation preserves nonnegative population under extreme pressure',()=>{
 const r=simulate({...defaultSimulation,pressure:100,protection:0,growth:0});assert.ok(r.values.every(v=>v>=0&&Number.isFinite(v)));assert.equal(r.final,0);
});
test('protection reduces the loss term under the same population model assumptions',()=>{
 const a=simulate({...defaultSimulation,protection:0}),b=simulate({...defaultSimulation,protection:100});assert.ok(b.final>a.final);assert.equal(b.loss,0);
});
import {skillNodes,workshopCourseHref} from '../app/workshop-skills.ts';
test('the twelve portfolio disciplines each have a usable practice exercise',()=>{
 assert.equal(skillNodes.length,12);
 assert.equal(new Set(skillNodes.map(skill=>skill.id)).size,12);
 for(const skill of skillNodes) {
  assert.ok(skill.prompt && skill.feedback && skill.application);
  assert.ok(skill.options[skill.correct]);
 }
});
test('every discipline can open its classroom directly within a journey',()=>{
 for(const skill of skillNodes) {
  const params=new URLSearchParams(workshopCourseHref(skill.id,undefined,'bay'));
  assert.deepEqual(Object.fromEntries(params),{view:'workshop',lesson:skill.id,stage:'classroom',journey:'bay'});
 }
});
