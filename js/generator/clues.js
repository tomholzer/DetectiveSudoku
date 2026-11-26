import {CONFIG} from '../config.js';
import {matches} from '../rules/registry.js';
import {available,conflict} from '../rules/spatial.js';
export function poolFor(g,p,a){
 const pool=[],i=a[p.id],cells=available(g);
 function add(type,value,text,other){const c={type,value,text,...(other?{other}: {})};const test=(g,i,j)=>matches(g,i,c,j);if(!test(g,i,other?a[other]:undefined))return;
 if(other){if(cells.every(x=>cells.every(y=>conflict(g,x,y)||test(g,x,y))))return;}else if(cells.every(x=>test(g,x)))return;
 pool.push({...c,test});}
 add('room',g.rooms[i],`I was in the ${CONFIG.roomNames[g.rooms[i]].toLowerCase()}.`);
 for(const t of Object.keys(CONFIG.objects)){add('on',t,t==='chair'?'I was sitting on a chair.':`I was on a ${t}.`);add('beside',t,`I was next to a ${t}.`);add('notBeside',t,`I was not next to any ${t}.`);add('roomWith',t,`I was in a room with a ${t}.`);add('roomWithout',t,`I was in a room without a ${t}.`);for(const u of Object.keys(CONFIG.objects))if(t!==u)add('besideNot',[t,u],`I was next to a ${t}, but not a ${u}.`);}
 add('wall',null,'I was next to a wall.');add('corner',null,'I was in a corner of the room.');add('noFurniture',null,'I was not next to any furniture.');add('either',['chair','bed'],'I was on a chair or a bed.');
 for(const q of g.people)if(q!==p){for(const dir of ['north','south','east','west'])add(dir,null,`I was ${dir} of ${q.name}.`,q.id);for(const n of [2,3]){add('rowDistance',n,`I was exactly ${n} rows away from ${q.name}.`,q.id);add('colDistance',n,`I was exactly ${n} columns away from ${q.name}.`,q.id);}add('differentRoom',null,`I was in a different room from ${q.name}.`,q.id);add('sameRoom',null,`I was in the same room as ${q.name}.`,q.id);}
 return pool;
}
