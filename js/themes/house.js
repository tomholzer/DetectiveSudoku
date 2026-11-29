export const HOUSE = {
    id: 'house',

    name: 'House',

    minRoomArea: 6,
    minObjectsPerRoom: 3,
    maxCoverage: 0.65,

    roomCounts: {
        6: [3, 4],
        9: [4, 5],
        12: [6, 8]
    },

    rooms: [
        {
            name: 'Living room',
            required: ['table'],
            allowed: [
                'table', 'chair', 'plant',
                'bookshelf', 'box'
            ]
        },
        {
            name: 'Bedroom',
            required: ['bed'],
            allowed: [
                'bed', 'chair', 'plant',
                'bookshelf', 'box'
            ]
        },
        {
            name: 'Study',
            required: ['bookshelf', 'table'],
            allowed: [
                'table', 'chair', 'bookshelf',
                'plant', 'box'
            ]
        },
        {
            name: 'Kitchen',
            required: ['table'],
            allowed: [
                'table', 'chair', 'plant', 'box'
            ]
        },
        {
            name: 'Dining room',
            required: ['table'],
            allowed: [
                'table', 'chair', 'plant',
                'bookshelf'
            ]
        },
        {
            name: 'Guest room',
            required: ['bed'],
            allowed: [
                'bed', 'chair', 'plant', 'box'
            ]
        },
        {
            name: 'Storage room',
            required: ['box'],
            allowed: [
                'box', 'bookshelf', 'plant'
            ]
        },
        {
            name: 'Reading room',
            required: ['bookshelf'],
            allowed: [
                'bookshelf', 'chair', 'plant',
                'table'
            ]
        }
    ]
};