import {available,valid,conflict} from '../rules/spatial.js';
import {matches} from '../rules/registry.js';
export function domains(g){const cells=available(g);return Object.fromEntries(g.people.map(p=>[p.id,cells.filter(i=>p.clues.filter(c=>!c.other).every(c=>matches(g,i,c)))]));}
export function solve(g,trace=true){const d=domains(g),steps=[];const log=message=>{if(trace)steps.push({message,domains:structuredClone(d)});};log('Apply environmental clues');const done=(status,assignment)=>({status,steps,domains:d,assignment});
 while(true){if(Object.values(d).some(v=>!v.length))return done('contradiction');const a=Object.fromEntries(Object.entries(d).filter(([,v])=>v.length===1).map(([k,v])=>[k,v[0]]));if(!valid(g,a))return done('contradiction');let changed=false;
 function reduce(k,predicate,message){const next=d[k].filter(predicate);if(next.length!==d[k].length){d[k]=next;changed=true;log(message);}}
 for(const p of g.people){reduce(p.id,i=>valid(g,{...a,[p.id]:i}),`Apply placement rules to ${p.name}`);for(const q of g.people){if(p===q)continue;const forward=p.clues.filter(c=>c.other===q.id),back=q.clues.filter(c=>c.other===p.id);reduce(p.id,i=>d[q.id].some(j=>!conflict(g,i,j)&&forward.every(c=>matches(g,i,c,j))&&back.every(c=>matches(g,j,c,i))),`Compare ${p.name} and ${q.name}`);}}
 if(!changed){if(Object.values(d).every(v=>v.length===1))return done(valid(g,a,true)?'solved':'contradiction',a);return done('stalled');}
 }
}
