import test from 'node:test';
import assert from 'node:assert/strict';
import { CONFIG } from '../js/config.js';

import {
    generate,
    solve,
    countSolutions,
    matches,
    valid
} from '../js/core.js';

const FORBIDDEN_RULES = [
    'row',
    'column',
    'sameRoom',
    'rowDistance',
    'colDistance',
    'north',
    'south',
    'east',
    'west'
];

for (const [w, h] of CONFIG.sizes) {
    test(`Quality ${w}x${h}`, () => {
        for (const seed of [101, 102]) {
            const g = generate(w, h, seed);

            assert.equal(g.people.length, w);

            const victim = g.people.find(
                person => person.id === g.victim
            );

            assert.equal(victim.clues.length, 0);

            assert.ok(valid(g, g.solution, true));

            assert.equal(countSolutions(g), 1);

            assert.deepEqual(
                solve(g).assignment,
                g.solution
            );

            for (const person of g.people) {
                for (const clue of person.clues) {
                    assert.ok(
                        matches(
                            g,
                            g.solution[person.id],
                            clue,
                            g.solution[clue.other]
                        )
                    );

                    assert.ok(
                        !FORBIDDEN_RULES.includes(clue.type)
                    );

                    if (clue.other) {
                        assert.notEqual(person.id, g.victim);
                        assert.notEqual(clue.other, g.victim);
                    }
                }
            }

            for (const person of g.people) {
                for (let k = 0; k < person.clues.length; k++) {
                    const [clue] = person.clues.splice(k, 1);

                    assert.notEqual(
                        solve(g, false).status,
                        'solved'
                    );

                    person.clues.splice(k, 0, clue);
                }
            }
        }
    });
}