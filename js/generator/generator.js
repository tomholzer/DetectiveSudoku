import {CONFIG,MODES} from '../config.js';
import {range,rng,shuffle,row,conflict} from '../rules/spatial.js';
import {poolFor} from './clues.js';
import {solve} from '../solver/logical.js';
import {countSolutions} from '../solver/exhaustive.js';
function layout(w,h,variant){return range(w*h).map(i=>{let x=i%w,y=Math.floor(i/w),split=Math.floor(h/2)+(variant%2&&x>=Math.floor(w/2)?1:0);return y<split?(x<Math.floor(w/2)?0:1):(w===9&&h===9?2+Math.min(2,Math.floor(x/3)):x<Math.floor(w/2)?2:3);});}

export function generate(w,h,seed=Date.now()){let r=rng(seed);for(let attempt=0;attempt<CONFIG.attempts;attempt++){let rooms=layout(w,h,attempt),roomCount=Math.max(...rooms)+1,g={w,h,rooms,roomCount,mode:MODES.classic,seed,objects:[],people:[]};let names=shuffle(CONFIG.names,r).slice(0,roomCount+1);g.people=names.map(name=>({id:name[0],name,clues:[]}));g.victim=g.people[0].id;let target=shuffle(range(roomCount),r)[0],targets=shuffle([...range(roomCount),target],r);targets.splice(targets.indexOf(target),1);targets.unshift(target);let a={};function place(k){if(k===g.people.length)return true;let p=g.people[k];for(let i of shuffle(range(w*h).filter(i=>rooms[i]===targets[k]),r)){if(Object.values(a).some(j=>conflict(g,i,j)))continue;a[p.id]=i;if(place(k+1))return true;delete a[p.id];}return false;}if(!place(0))continue;let used=new Set();for(let i of shuffle(range(w*h),r)){if(g.objects.length>=Math.floor(w*h/5))break;let type=shuffle(Object.keys(CONFIG.objects),r)[0],def=CONFIG.objects[type],cells=range(def.w).map(x=>i+x);if(cells.some(j=>j>=w*h||row(g,j)!==row(g,i)||rooms[j]!==rooms[i]||used.has(j)||(!def.open&&Object.values(a).includes(j))))continue;cells.forEach(j=>used.add(j));g.objects.push({type,cells});}
for(const p of g.people)p.clues=[];
const pool=shuffle(g.people.flatMap(p=>poolFor(g,p,a).map(c=>({p,c}))),r);
// Prefer informative clues, but retain random ordering among comparable choices.
let result=solve(g,false);
for(let k=0;k<36&&result.status!=='solved';k++){
 let best=-1,score=-Infinity;
 for(let j=0;j<pool.length;j++){
 const {p,c}=pool[j]; if(p.clues.length>=4)continue;
 const d=result.domains[p.id]; const n=d.filter(i=>c.other?result.domains[c.other].some(v=>c.test(g,i,v)):c.test(g,i)).length;
 const gain=(d.length-n)/Math.max(1,d.length)+(c.other?.22:0)-p.clues.length*.12;
 if(gain>score){score=gain;best=j;}
 }
 if(best<0)break;
 const {p,c}=pool.splice(best,1)[0]; const {test,...serial}=c;p.clues.push(serial);result=solve(g,false);
}
if(result.status!=='solved')continue;
for(const p of shuffle(g.people,r))for(let k=p.clues.length-1;k>=0;k--){const [c]=p.clues.splice(k,1);if(solve(g,false).status!=='solved')p.clues.splice(k,0,c);}
const clues=g.people.flatMap(p=>p.clues);
if(clues.length<4||!clues.some(c=>c.other)||clues.filter(c=>c.other).length<Math.ceil(clues.length*.2)||clues.filter(c=>!c.other&&c.type!=='room').length<Math.ceil(clues.length*.4))continue;
if(countSolutions(g)!==1)continue;
g.solution=a;g.culprit=g.people.find(p=>p.id!==g.victim&&rooms[a[p.id]]===rooms[a[g.victim]]).id;return g;
}throw Error('Generation failed: no quality case found. Try New again.');}
