export const NPC_ANIMATIONS = {
    'WALKING_DOWN': { startFrame: 1, endFrame: 3, frameTime: 250, loop: true },
    'WALKING_LEFT': { startFrame: 5, endFrame: 7, frameTime: 250, loop: true },
    'WALKING_RIGHT': { startFrame: 9, endFrame: 11, frameTime: 250, loop: true },
    'WALKING_UP': { startFrame: 13, endFrame: 15, frameTime: 250, loop: true },
    'STANDING_DOWN': { startFrame: 0, endFrame: 0, frameTime: 250, loop: false },
    'STANDING_RIGHT': { startFrame: 8, endFrame: 8, frameTime: 250, loop: false },
    'STANDING_UP': { startFrame: 12, endFrame: 12, frameTime: 250, loop: false },
    'STANDING_LEFT': { startFrame: 4, endFrame: 4, frameTime: 250, loop: false }
}

export const FOX_ANIMATIONS = {
    'WALKING_DOWN': { startFrame: 0, endFrame: 5, frameTime: 150, loop: true },
    'WALKING_UP': { startFrame: 6, endFrame: 11, frameTime: 150, loop: true },
    'WALKING_LEFT': { startFrame: 12, endFrame: 17, frameTime: 150, loop: true },
    'WALKING_RIGHT': { startFrame: 18, endFrame: 23, frameTime: 150, loop: true },

    'RUNNING_DOWN': { startFrame: 24, endFrame: 29, frameTime: 100, loop: true },
    'RUNNING_UP': { startFrame: 30, endFrame: 35, frameTime: 100, loop: true },
    'RUNNING_RIGHT': { startFrame: 36, endFrame: 41, frameTime: 100, loop: true },
    'RUNNING_LEFT': { startFrame: 42, endFrame: 47, frameTime: 100, loop: true },

    'STANDING_DOWN': { startFrame: 48, endFrame: 51, frameTime: 200, loop: true },
    'STANDING_UP': { startFrame: 54, endFrame: 57, frameTime: 200, loop: true },
    'STANDING_LEFT': { startFrame: 60, endFrame: 63, frameTime: 200, loop: true },
    'STANDING_RIGHT': { startFrame: 66, endFrame: 69, frameTime: 200, loop: true },

    'DAMAGING_DOWN': { startFrame: 72, endFrame: 75, frameTime: 200, loop: true },
    'DAMAGING_UP': { startFrame: 78, endFrame: 81, frameTime: 200, loop: true },
    'DAMAGING_LEFT': { startFrame: 84, endFrame: 87, frameTime: 200, loop: true },
    'DAMAGING_RIGHT': { startFrame: 90, endFrame: 93, frameTime: 200, loop: true },

    'DYING_DOWN': { startFrame: 96, endFrame: 101, frameTime: 200, loop: false },
    'DYING_UP': { startFrame: 102, endFrame: 107, frameTime: 200, loop: false },
    'DYING_LEFT': { startFrame: 108, endFrame: 113, frameTime: 200, loop: false },
    'DYING_RIGHT': { startFrame: 114, endFrame: 119, frameTime: 200, loop: false },

    'ATTACKING_DOWN': {
        startFrame: 48, endFrame: 51, frameTime: 200, loop: false,
        onFrameEvent: {
            49: ['attack:spawn_hitbox']
        }
    },
    'ATTACKING_UP': {
        startFrame: 54, endFrame: 57, frameTime: 200, loop: false, 
        onFrameEvent: {
            55: ['attack:spawn_hitbox']
        }
    },
    'ATTACKING_LEFT': {
        startFrame: 60, endFrame: 63, frameTime: 200, loop: false,
        onFrameEvent: {
            61: ['attack:spawn_hitbox']
        }
    },
    'ATTACKING_RIGHT': {
        startFrame: 66, endFrame: 69, frameTime: 200, loop: false,
        onFrameEvent: {
            67: ['attack:spawn_hitbox']
        }
    },
}

export const BIRD_ANIMATIONS = {
    'WALKING_DOWN': { startFrame: 0, endFrame: 5, frameTime: 150, loop: true },
    'WALKING_UP': { startFrame: 6, endFrame: 11, frameTime: 150, loop: true },
    'WALKING_LEFT': { startFrame: 12, endFrame: 17, frameTime: 150, loop: true },
    'WALKING_RIGHT': { startFrame: 18, endFrame: 23, frameTime: 150, loop: true },

    'RUNNING_DOWN': { startFrame: 24, endFrame: 29, frameTime: 100, loop: true },
    'RUNNING_UP': { startFrame: 30, endFrame: 35, frameTime: 100, loop: true },
    'RUNNING_LEFT': { startFrame: 36, endFrame: 41, frameTime: 100, loop: true },
    'RUNNING_RIGHT': { startFrame: 42, endFrame: 47, frameTime: 100, loop: true },

    'STANDING_DOWN': { startFrame: 48, endFrame: 51, frameTime: 200, loop: true },
    'STANDING_UP': { startFrame: 54, endFrame: 57, frameTime: 200, loop: true },
    'STANDING_LEFT': { startFrame: 60, endFrame: 63, frameTime: 200, loop: true },
    'STANDING_RIGHT': { startFrame: 66, endFrame: 69, frameTime: 200, loop: true },

    'DAMAGING_DOWN': { startFrame: 72, endFrame: 75, frameTime: 200, loop: true },
    'DAMAGING_UP': { startFrame: 78, endFrame: 81, frameTime: 200, loop: true },
    'DAMAGING_LEFT': { startFrame: 84, endFrame: 87, frameTime: 200, loop: true },
    'DAMAGING_RIGHT': { startFrame: 90, endFrame: 93, frameTime: 200, loop: true },

    'DYING_DOWN': { startFrame: 96, endFrame: 101, frameTime: 200, loop: false },
    'DYING_UP': { startFrame: 102, endFrame: 107, frameTime: 200, loop: false },
    'DYING_LEFT': { startFrame: 108, endFrame: 113, frameTime: 200, loop: false },
    'DYING_RIGHT': { startFrame: 114, endFrame: 119, frameTime: 200, loop: false },
}

export const DEER_ANIMATIONS = {
    'WALKING_DOWN': { startFrame: 0, endFrame: 5, frameTime: 150, loop: true },
    'WALKING_UP': { startFrame: 6, endFrame: 11, frameTime: 150, loop: true },
    'WALKING_LEFT': { startFrame: 12, endFrame: 17, frameTime: 150, loop: true },
    'WALKING_RIGHT': { startFrame: 18, endFrame: 23, frameTime: 150, loop: true },

    'RUNNING_DOWN': { startFrame: 24, endFrame: 29, frameTime: 100, loop: true },
    'RUNNING_UP': { startFrame: 30, endFrame: 35, frameTime: 100, loop: true },
    'RUNNING_LEFT': { startFrame: 36, endFrame: 41, frameTime: 100, loop: true },
    'RUNNING_RIGHT': { startFrame: 42, endFrame: 47, frameTime: 100, loop: true },

    'STANDING_DOWN': { startFrame: 48, endFrame: 51, frameTime: 200, loop: true },
    'STANDING_UP': { startFrame: 54, endFrame: 57, frameTime: 200, loop: true },
    'STANDING_LEFT': { startFrame: 60, endFrame: 63, frameTime: 200, loop: true },
    'STANDING_RIGHT': { startFrame: 66, endFrame: 69, frameTime: 200, loop: true },

    'DAMAGING_DOWN': { startFrame: 72, endFrame: 75, frameTime: 200, loop: true },
    'DAMAGING_UP': { startFrame: 78, endFrame: 81, frameTime: 200, loop: true },
    'DAMAGING_LEFT': { startFrame: 84, endFrame: 87, frameTime: 200, loop: true },
    'DAMAGING_RIGHT': { startFrame: 90, endFrame: 93, frameTime: 200, loop: true },

    'DYING_DOWN': { startFrame: 96, endFrame: 101, frameTime: 200, loop: false },
    'DYING_UP': { startFrame: 102, endFrame: 107, frameTime: 200, loop: false },
    'DYING_LEFT': { startFrame: 108, endFrame: 113, frameTime: 200, loop: false },
    'DYING_RIGHT': { startFrame: 114, endFrame: 119, frameTime: 200, loop: false },
}

export const BOAR_ANIMATIONS = {
    'WALKING_DOWN': { startFrame: 0, endFrame: 5, frameTime: 150, loop: true },
    'WALKING_UP': { startFrame: 6, endFrame: 11, frameTime: 150, loop: true },
    'WALKING_LEFT': { startFrame: 12, endFrame: 17, frameTime: 150, loop: true },
    'WALKING_RIGHT': { startFrame: 18, endFrame: 23, frameTime: 150, loop: true },

    'RUNNING_DOWN': { startFrame: 24, endFrame: 28, frameTime: 100, loop: true },
    'RUNNING_UP': { startFrame: 30, endFrame: 34, frameTime: 100, loop: true },
    'RUNNING_LEFT': { startFrame: 36, endFrame: 40, frameTime: 100, loop: true },
    'RUNNING_RIGHT': { startFrame: 42, endFrame: 46, frameTime: 100, loop: true },

    'STANDING_DOWN': { startFrame: 48, endFrame: 51, frameTime: 200, loop: true },
    'STANDING_UP': { startFrame: 54, endFrame: 57, frameTime: 200, loop: true },
    'STANDING_LEFT': { startFrame: 60, endFrame: 63, frameTime: 200, loop: true },
    'STANDING_RIGHT': { startFrame: 66, endFrame: 69, frameTime: 200, loop: true },

    'DAMAGING_DOWN': { startFrame: 72, endFrame: 75, frameTime: 200, loop: true },
    'DAMAGING_UP': { startFrame: 78, endFrame: 81, frameTime: 200, loop: true },
    'DAMAGING_LEFT': { startFrame: 84, endFrame: 87, frameTime: 200, loop: true },
    'DAMAGING_RIGHT': { startFrame: 90, endFrame: 93, frameTime: 200, loop: true },

    'DYING_DOWN': { startFrame: 96, endFrame: 101, frameTime: 200, loop: false },
    'DYING_UP': { startFrame: 102, endFrame: 107, frameTime: 200, loop: false },
    'DYING_LEFT': { startFrame: 108, endFrame: 113, frameTime: 200, loop: false },
    'DYING_RIGHT': { startFrame: 114, endFrame: 119, frameTime: 200, loop: false },

    'ATTACKING_DOWN': {
        startFrame: 120, endFrame: 124, frameTime: 200, loop: false,
        onFrameEvent: {
            122: ['attack:spawn_hitbox']
        }
    },
    'ATTACKING_UP': {
        startFrame: 126, endFrame: 130, frameTime: 200, loop: false,
        onFrameEvent: {
            128: ['attack:spawn_hitbox']
        }
    },
    'ATTACKING_LEFT': {
        startFrame: 132, endFrame: 136, frameTime: 200, loop: false,
        onFrameEvent: {
            134: ['attack:spawn_hitbox']
        }
    },
    'ATTACKING_RIGHT': {
        startFrame: 138, endFrame: 142, frameTime: 200, loop: false,
        onFrameEvent: {
            140: ['attack:spawn_hitbox']
        }
    }
}

export const RABBIT_ANIMATIONS = {
    'WALKING_DOWN': { startFrame: 0, endFrame: 4, frameTime: 150, loop: true },
    'WALKING_UP': { startFrame: 6, endFrame: 10, frameTime: 150, loop: true },
    'WALKING_LEFT': { startFrame: 12, endFrame: 16, frameTime: 150, loop: true },
    'WALKING_RIGHT': { startFrame: 18, endFrame: 22, frameTime: 150, loop: true },

    'RUNNING_DOWN': { startFrame: 24, endFrame: 29, frameTime: 100, loop: true },
    'RUNNING_UP': { startFrame: 30, endFrame: 35, frameTime: 100, loop: true },
    'RUNNING_LEFT': { startFrame: 36, endFrame: 41, frameTime: 100, loop: true },
    'RUNNING_RIGHT': { startFrame: 42, endFrame: 47, frameTime: 100, loop: true },

    'STANDING_DOWN': { startFrame: 48, endFrame: 51, frameTime: 200, loop: true },
    'STANDING_UP': { startFrame: 54, endFrame: 57, frameTime: 200, loop: true },
    'STANDING_LEFT': { startFrame: 60, endFrame: 63, frameTime: 200, loop: true },
    'STANDING_RIGHT': { startFrame: 66, endFrame: 69, frameTime: 200, loop: true },

    'DAMAGING_DOWN': { startFrame: 72, endFrame: 75, frameTime: 200, loop: true },
    'DAMAGING_UP': { startFrame: 78, endFrame: 81, frameTime: 200, loop: true },
    'DAMAGING_LEFT': { startFrame: 84, endFrame: 87, frameTime: 200, loop: true },
    'DAMAGING_RIGHT': { startFrame: 90, endFrame: 93, frameTime: 200, loop: true },

    'DYING_DOWN': { startFrame: 96, endFrame: 101, frameTime: 200, loop: false },
    'DYING_UP': { startFrame: 102, endFrame: 107, frameTime: 200, loop: false },
    'DYING_LEFT': { startFrame: 108, endFrame: 113, frameTime: 200, loop: false },
    'DYING_RIGHT': { startFrame: 114, endFrame: 119, frameTime: 200, loop: false },
}

