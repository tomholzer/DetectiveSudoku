export const CONFIG = {
    sizes: [
        [6, 6],
        [9, 6],
        [6, 9],
        [9, 9]
    ],

    maxVisible: 4,
    attempts: 150,

    roomColors: [
        '#e8dcb9',
        '#ddd0df',
        '#cbded8',
        '#e8cda3',
        '#d4dfc2'
    ],

    names: [
        'Alexander',
        'Beth',
        'Clara',
        'Delilah',
        'Emma',
        'Gordon',
        'Henry',
        'Iris',
        'James',
        'Kate',
        'Liam',
        'Mia',
        'Nora',
        'Oliver',
        'Peter',
        'Rose',
        'Samuel',
        'Verne'
    ],

    roomNames: [
        'Living room',
        'Bedroom',
        'Study',
        'Kitchen',
        'Dining room'
    ],

    objects: {
        chair: {
            name: 'chair',
            w: 1,
            h: 1,
            open: true,
            front: 'down'
        },

        table: {
            name: 'table',
            w: 1,
            h: 1,
            open: false,
            front: null
        },

        plant: {
            name: 'potted plant',
            w: 1,
            h: 1,
            open: false,
            front: null
        },

        bed: {
            name: 'bed',
            w: 2,
            h: 1,
            open: true,
            front: null
        },

        box: {
            name: 'box',
            w: 1,
            h: 1,
            open: false,
            front: null
        },

        bookshelf: {
            name: 'bookshelf',
            w: 1,
            h: 1,
            open: false,
            front: 'down'
        }
    },

    storage: 'detective-v3',
    version: '0.2.2'
};

export const MODES = {
    classic: {
        murderers: 1,
        uniqueRows: true,
        uniqueColumns: true
    }
};