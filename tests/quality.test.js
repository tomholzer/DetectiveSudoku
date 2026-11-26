import test from 'node:test';
import assert from 'node:assert/strict';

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

const SIZES = [
    [6, 6],
    [9, 6],
    [6, 9],
    [9, 9]
];

for (const [w, h] of SIZES) {
    test(`Quality ${w}x${h}`, () => {
        for (const seed of [101, 102]) {
            const g = generate(w, h, seed);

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