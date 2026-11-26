import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,solve,countSolutions,matches,valid} from '../js/core.js';
for(const [w,h] of [[6,6],[9,6],[6,9],[9,9]])test(`Quality ${w}x${h}`,()=>{for(const seed of [101,102]){const g=generate(w,h,seed);assert.ok(valid(g,g.solution,true));assert.equal(countSolutions(g),1);assert.deepEqual(solve(g).assignment,g.solution);for(const p of g.people)for(const c of p.clues){assert.ok(matches(g,g.solution[p.id],c,g.solution[c.other]));assert.ok(!['row','column'].includes(c.type));}for(const p of g.people)for(let k=0;k<p.clues.length;k++){const [c]=p.clues.splice(k,1);assert.notEqual(solve(g,false).status,'solved');p.clues.splice(k,0,c);}}});
