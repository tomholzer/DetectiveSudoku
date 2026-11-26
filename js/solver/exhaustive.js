import {available,valid} from '../rules/spatial.js';
import {matches} from '../rules/registry.js';
export function countSolutions(g,limit=2){const cells=available(g),d=Object.fromEntries(g.people.map(p=>[p.id,cells.filter(i=>p.clues.filter(c=>!c.other).every(c=>matches(g,i,c)))]));let count=0;
 function consistent(a){return valid(g,a)&&g.people.every(p=>!(p.id in a)||p.clues.every(c=>!c.other||!(c.other in a)||matches(g,a[p.id],c,a[c.other])));}
 function visit(a){if(count>=limit)return;if(Object.keys(a).length===g.people.length){if(valid(g,a,true)&&consistent(a))count++;return;}const choices=Object.keys(d).filter(k=>!(k in a)).map(k=>[k,d[k].filter(i=>consistent({...a,[k]:i}))]).sort((a,b)=>a[1].length-b[1].length);const [k,v]=choices[0];for(const i of v)visit({...a,[k]:i});}visit({});return count;}
