import {available,conflict} from './core.js';
export const fresh=()=>({notes:{},placed:{},excluded:[],history:[]});
export function candidates(g,s,p){return (s.notes[p]||[]).filter(i=>available(g).includes(i)&&!(p===g.victim&&s.excluded.includes(i))&&!Object.entries(s.placed).some(([q,j])=>q!==p&&conflict(g,i,j)));}
export function snapshot(s){let {history,...rest}=s;s.history.push(structuredClone(rest));}
export function undo(s){let old=s.history.pop();if(old)Object.assign(s,old);}
export function confirm(g,s,p){let c=candidates(g,s,p);if(c.length!==1||p in s.placed)return false;snapshot(s);s.placed[p]=c[0];return true;}
