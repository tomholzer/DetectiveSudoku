import {CONFIG,MODES} from '../config.js';
export const range=n=>Array.from({length:n},(_,i)=>i);
export function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export const row=(g,i)=>Math.floor(i/g.w), col=(g,i)=>i%g.w;
export const conflict=(g,a,b)=>a===b||(g.mode.uniqueRows&&row(g,a)===row(g,b))||(g.mode.uniqueColumns&&col(g,a)===col(g,b));
export const adjacent=(g,a,b)=>g.rooms[a]===g.rooms[b]&&Math.abs(row(g,a)-row(g,b))+Math.abs(col(g,a)-col(g,b))===1;
export const available=g=>range(g.w*g.h).filter(i=>!g.objects.some(o=>!CONFIG.objects[o.type].open&&o.cells.includes(i)));
export function valid(g,a,full=false){if(Object.values(a).some(i=>!Number.isInteger(i)||i<0||i>=g.w*g.h||g.objects.some(o=>!CONFIG.objects[o.type].open&&o.cells.includes(i))))return false;let entries=Object.entries(a),counts=range(g.roomCount).map(()=>0);for(let [p,i] of entries){counts[g.rooms[i]]++;if(entries.some(([q,j])=>p!==q&&conflict(g,i,j)))return false;}let vr=a[g.victim];if(counts.some((n,k)=>n>(vr===undefined?2:g.rooms[vr]===k?1+g.mode.murderers:1)))return false;if(counts.filter(n=>n>1).length>1)return false;return !full||(entries.length===g.people.length&&vr!==undefined&&counts.every((n,k)=>n===(g.rooms[vr]===k?1+g.mode.murderers:1)));
}
