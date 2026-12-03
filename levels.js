export const levels = [
    {
        spawn: { x: 50, y: 315 },
        door: { x: 715, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 300, h: 100 },
            { x: 300, y: 350, w: 120, h: 100, trap: 'fall', triggerX: 260, triggered: false },
            { x: 420, y: 350, w: 380, h: 100 }
        ],
        spikes: [
            { x: 640, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 580, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 715, y: 304, w: 36, h: 46, trap: 'moveLeft', triggerX: 650, triggered: false, targetX: 550 },
        platforms: [
            { x: 0, y: 350, w: 180, h: 100 },
            { x: 250, y: 300, w: 90, h: 20 },
            { x: 425, y: 250, w: 85, h: 20, trap: 'slideRight', triggerX: 320, triggered: false },
            { x: 520, y: 350, w: 280, h: 100 }
        ],
        spikes: [
            { x: 560, y: 325, w: 30, h: 25, targetY: 325, triggered: true },
            { x: 650, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 610, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 725, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 800, h: 100 },
            { x: 150, y: 200, w: 135, h: 40 },
            { x: 330, y: 200, w: 125, h: 40 },
            { x: 505, y: 200, w: 145, h: 40 }
        ],
        spikes: [
            { x: 220, y: 240, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 180, triggered: false },
            { x: 350, y: 240, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 310, triggered: false },
            { x: 480, y: 240, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 440, triggered: false },
            { x: 600, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 550, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 730, y: 184, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 180, h: 100 },
            { x: 210, y: 310, w: 110, h: 20, trap: 'fall', triggerX: 210, triggered: false, fallSpeed: 4 },
            { x: 380, y: 270, w: 110, h: 20 },
            { x: 530, y: 230, w: 270, h: 220 }
        ],
        spikes: [
            { x: 630, y: 230, w: 30, h: 25 },
            { x: 700, y: 230, w: 30, h: 25 }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 735, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 180, h: 100 },
            { x: 220, y: 310, w: 105, h: 20 },
            { x: 400, y: 270, w: 105, h: 20 },
            { x: 550, y: 350, w: 250, h: 100 }
        ],
        spikes: [
            { x: 660, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 610, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 735, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 220, h: 100 },
            { x: 270, y: 295, w: 100, h: 20 },
            { x: 450, y: 255, w: 100, h: 20, trap: 'fall', triggerX: 420, triggered: false, fallSpeed: 4 },
            { x: 625, y: 350, w: 175, h: 100 }
        ],
        spikes: [
            { x: 680, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 635, triggered: false }
        ]
    },
    {
        spawn: { x: 40, y: 315 },
        door: { x: 735, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 175, h: 100 },
            { x: 220, y: 310, w: 95, h: 20 },
            { x: 385, y: 280, w: 95, h: 20, trap: 'fall', triggerX: 350, triggered: false, fallSpeed: 4 },
            { x: 550, y: 310, w: 100, h: 20 },
            { x: 710, y: 350, w: 90, h: 100 }
        ],
        spikes: [
            { x: 590, y: 285, w: 30, h: 25, targetY: 285, trap: 'popup', triggerX: 555, triggered: false }
        ]
    },
    {
        spawn: { x: 35, y: 315 },
        door: { x: 750, y: 304, w: 36, h: 46 },
        boss: {
            x: 670,
            y: 294,
            w: 100,
            h: 56,
            health: 5,
            maxHealth: 5,
            phase: 'idle',
            timer: 1100,
            wave: null
        },
        platforms: [
            { x: 0, y: 350, w: 125, h: 100 },
            { x: 170, y: 305, w: 78, h: 20, trap: 'fall', triggerX: 150, triggered: false, fallSpeed: 6 },
            { x: 290, y: 250, w: 76, h: 20, trap: 'fall', triggerX: 275, triggered: false, fallSpeed: 7 },
            { x: 410, y: 295, w: 78, h: 20 },
            { x: 530, y: 330, w: 75, h: 20, trap: 'fall', triggerX: 510, triggered: false, fallSpeed: 7 },
            { x: 625, y: 350, w: 175, h: 100 }
        ],
        spikes: [
            { x: 315, y: 225, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 290, triggered: false },
            { x: 555, y: 305, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 525, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 744, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 155, h: 100 },
            { x: 195, y: 320, w: 100, h: 20 },
            { x: 350, y: 275, w: 95, h: 20, trap: 'fall', triggerX: 330, triggered: false, fallSpeed: 5 },
            { x: 505, y: 315, w: 100, h: 20 },
            { x: 640, y: 350, w: 160, h: 100 }
        ],
        spikes: [
            { x: 690, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 650, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 744, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 115, h: 100 },
            { x: 155, y: 315, w: 95, h: 20 },
            { x: 300, y: 265, w: 90, h: 20, trap: 'fall', triggerX: 280, triggered: false, fallSpeed: 5 },
            { x: 445, y: 300, w: 90, h: 20 },
            { x: 590, y: 250, w: 85, h: 20 },
            { x: 690, y: 350, w: 110, h: 100 }
        ],
        spikes: [
            { x: 700, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 665, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 750, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 115, h: 100 },
            { x: 165, y: 315, w: 90, h: 20 },
            { x: 310, y: 270, w: 90, h: 20, trap: 'fall', triggerX: 290, triggered: false, fallSpeed: 5 },
            { x: 455, y: 225, w: 90, h: 20 },
            { x: 600, y: 280, w: 90, h: 20, trap: 'fall', triggerX: 580, triggered: false, fallSpeed: 5 },
            { x: 730, y: 350, w: 70, h: 100 }
        ],
        spikes: [
            { x: 480, y: 200, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 460, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 748, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 130, h: 100 },
            { x: 175, y: 315, w: 90, h: 20 },
            { x: 305, y: 270, w: 95, h: 20, trap: 'fall', triggerX: 285, triggered: false, fallSpeed: 5 },
            { x: 440, y: 310, w: 95, h: 20 },
            { x: 575, y: 265, w: 95, h: 20, trap: 'fall', triggerX: 555, triggered: false, fallSpeed: 5 },
            { x: 700, y: 350, w: 100, h: 100 }
        ],
        spikes: [
            { x: 335, y: 245, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 310, triggered: false },
            { x: 730, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 700, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 748, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 145, h: 100 },
            { x: 190, y: 300, w: 95, h: 20 },
            { x: 330, y: 250, w: 95, h: 20, trap: 'fall', triggerX: 310, triggered: false, fallSpeed: 6 },
            { x: 470, y: 300, w: 90, h: 20 },
            { x: 600, y: 245, w: 90, h: 20 },
            { x: 710, y: 350, w: 90, h: 100 }
        ],
        spikes: [
            { x: 355, y: 225, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 335, triggered: false },
            { x: 725, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 700, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 748, y: 304, w: 36, h: 46 },
        platforms: [
            { x: 0, y: 350, w: 120, h: 100 },
            { x: 165, y: 315, w: 90, h: 20, trap: 'fall', triggerX: 150, triggered: false, fallSpeed: 6 },
            { x: 300, y: 275, w: 95, h: 20 },
            { x: 440, y: 315, w: 90, h: 20, trap: 'fall', triggerX: 420, triggered: false, fallSpeed: 6 },
            { x: 575, y: 280, w: 95, h: 20 },
            { x: 700, y: 350, w: 100, h: 100 }
        ],
        spikes: [
            { x: 320, y: 250, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 300, triggered: false },
            { x: 720, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 695, triggered: false }
        ]
    },
    {
        world: 'ice',
        spawn: { x: 35, y: 315 },
        door: { x: 750, y: 304, w: 36, h: 46 },
        boss: {
            type: 'yeti',
            x: 660,
            y: 262,
            w: 112,
            h: 88,
            health: 6,
            maxHealth: 6,
            phase: 'idle',
            timer: 1400,
            wave: null
        },
        platforms: [
            { x: 0, y: 350, w: 100, h: 100 },
            { x: 135, y: 310, w: 70, h: 20, trap: 'fall', triggerX: 120, triggered: false, fallSpeed: 7 },
            { x: 240, y: 255, w: 68, h: 20 },
            { x: 345, y: 295, w: 70, h: 20, trap: 'fall', triggerX: 330, triggered: false, fallSpeed: 7 },
            { x: 455, y: 235, w: 68, h: 20 },
            { x: 560, y: 290, w: 70, h: 20, trap: 'fall', triggerX: 545, triggered: false, fallSpeed: 7 },
            { x: 650, y: 350, w: 150, h: 100 }
        ],
        spikes: [
            { x: 260, y: 230, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 240, triggered: false },
            { x: 475, y: 210, w: 30, h: 25, upsideDown: true, trap: 'drop', triggerX: 455, triggered: false },
            { x: 670, y: 350, w: 30, h: 25, targetY: 325, trap: 'popup', triggerX: 650, triggered: false }
        ]
    }
];