import {row,col,adjacent} from './spatial.js';
const wall=(g,i,dr,dc)=>{const r=row(g,i)+dr,c=col(g,i)+dc;return r<0||r>=g.h||c<0||c>=g.w||g.rooms[r*g.w+c]!==g.rooms[i];};
const near=(g,i,t)=>g.objects.some(o=>(!t||o.type===t)&&o.cells.some(j=>adjacent(g,i,j)));
const on=(g,i,t)=>g.objects.some(o=>o.type===t&&o.cells.includes(i));
const has=(g,i,t)=>g.objects.some(o=>o.type===t&&o.cells.some(j=>g.rooms[j]===g.rooms[i]));
export const RULES={
 room:(g,i,c)=>g.rooms[i]===c.value,
 on:(g,i,c)=>on(g,i,c.value), beside:(g,i,c)=>near(g,i,c.value),
 notBeside:(g,i,c)=>!near(g,i,c.value), roomWith:(g,i,c)=>has(g,i,c.value), roomWithout:(g,i,c)=>!has(g,i,c.value),
 wall:(g,i)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([r,c])=>wall(g,i,r,c)),
 corner:(g,i)=>(wall(g,i,1,0)||wall(g,i,-1,0))&&(wall(g,i,0,1)||wall(g,i,0,-1)),
 noFurniture:(g,i)=>!near(g,i),
 either:(g,i,c)=>c.value.some(t=>on(g,i,t)),
 besideNot:(g,i,c)=>near(g,i,c.value[0])&&!near(g,i,c.value[1]),
 north:(g,i,c,j)=>row(g,i)<row(g,j), south:(g,i,c,j)=>row(g,i)>row(g,j),
 west:(g,i,c,j)=>col(g,i)<col(g,j), east:(g,i,c,j)=>col(g,i)>col(g,j),
 rowDistance:(g,i,c,j)=>Math.abs(row(g,i)-row(g,j))===c.value,
 colDistance:(g,i,c,j)=>Math.abs(col(g,i)-col(g,j))===c.value,
 differentRoom:(g,i,c,j)=>g.rooms[i]!==g.rooms[j],
 sameRoom:(g,i,c,j)=>g.rooms[i]===g.rooms[j]
};
export const matches=(g,i,c,j)=>RULES[c.type](g,i,c,j);
