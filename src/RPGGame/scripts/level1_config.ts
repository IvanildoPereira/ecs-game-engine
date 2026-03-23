import { IEntity } from "../../lib/engine/ecs/Entity";
import { PredatorBehaviors, PreyBehaviors } from "../AIBehaviors/index";
import { RigidBodyComponent } from "../components";
import { Animations, MapsSpots, Sprites, Tiles } from '../assets'

export interface ILevelConfig {
    assets?: Record<string, { name: string, src: string }[]>
    map_config: {
        spritesheetName: string;
        walls: number[][];
        width: number;
        height: number;
        tile_size: {
            width: number;
            height: number;
        };
        maps: {
            name: string;
            spots: number[][];
            order: number;
        }[];
    };
    entities: { name: string, components: { type: string, config?: any }[] }[]
}

const defaultCaracterSpriteConfig = { sheetColumns: 4, sheetRows: 4, currentFrame: 0, order: 2 }
const defaultAnimalsSpriteConfig = { sheetColumns: 6, sheetRows: 9, currentFrame: 0, order: 2 }

const animalBasicsComponents = [
    {
        type: 'StateComponent',
        config: { initialState: 'STANDING_DOWN' }
    },
    {
        type: 'BoxColliderComponent',
        config: { size: { x: 20, y: 20 }, offset: { x: 5, y: 10 }, isTrigger: false }
    },
    {
        type: 'RigidBodyComponent',
    },
]


const caracterBasicsComponents = [
    {
        type: 'StateComponent',
        config: { initialState: 'STANDING_DOWN' }
    },
    {
        type: 'BoxColliderComponent',
        config: { size: { x: 25, y: 20 }, offset: { x: 5, y: 28 }, isTrigger: false }
    },
    {
        type: 'RigidBodyComponent',
    },
    {
        type: 'AnimationComponent',
        config: {
            animations: Animations.NPC_ANIMATIONS,
            initialState: 'STANDING_DOWN'
        }
    },
    { type: 'RaycastComponent' },
    {
        type: 'ContextDebugComponent',
        config: {}
    },
]



const npc_stearing_behaviors = [
    {
        type: 'FollowComponent',
        config: {}
    },
    {
        type: 'FleeComponent',
        config: {}
    },
    {
        type: 'WanderComponent',
        config: {}
    },
    {
        type: 'AvoidanceComponent',
        config: {}
    },
]

const bunnyComponents = [
    ...animalBasicsComponents,
    {
        type: 'AnimationComponent',
        config: {
            animations: Animations.RABBIT_ANIMATIONS,
            initialState: 'STANDING_DOWN'
        }
    },
    {
        type: 'MultiSensorComponent',
        config: [
            {
                name: 'npc_sensor',
                range: 80,
                fovAngle: 360,
                requiresLineOfSight: true,
                filter: (entity: IEntity) => {
                    const rb = entity.getComponent(RigidBodyComponent);
                    return rb?.isStatic === false;
                },
            },
            {
                name: 'avoidance',
                range: 30,
                requiresLineOfSight: false,
                fovAngle: 360,
                filter: (entity: IEntity) => !entity.getComponent(RigidBodyComponent)
            },
        ]
    },
    {
        type: 'UtilityAIComponent',
        config: {
            behaviors: PreyBehaviors
        }
    },
    ...npc_stearing_behaviors,
]

const foxComponents = [
    ...animalBasicsComponents,
    {
        type: 'AnimationComponent',
        config: {
            animations: Animations.FOX_ANIMATIONS,
            initialState: 'STANDING_DOWN'
        }
    },
    {
        type: 'MultiSensorComponent',
        config: [
            {
                name: 'npc_sensor',
                range: 80,
                fovAngle: 360,
                requiresLineOfSight: true,
                filter: (entity: IEntity) => {
                    const rb = entity.getComponent(RigidBodyComponent);
                    return rb?.isStatic === false;
                },
            },
            {
                name: 'avoidance',
                range: 30,
                requiresLineOfSight: false,
                fovAngle: 360,
                filter: (entity: IEntity) => !entity.getComponent(RigidBodyComponent)
            },
        ]
    },
    {
        type: 'UtilityAIComponent',
        config: {
            behaviors: PredatorBehaviors
        }
    },
    ...npc_stearing_behaviors,
]

const bunnies = Array.from({ length: 100 }, (_, index) => index).map((bunny) => {
    return {
        name: `bunny_${bunny}`,
        components: [
            ...bunnyComponents,
            {
                type: 'SpriteComponent',
                config: { resourceName: 'bunny_sprite', ...defaultAnimalsSpriteConfig }
            },
            {
                type: 'TransformComponent',
                config: { position: { x: 150 + (bunny * 20), y: 500 }, size: { x: 32, y: 32 }, }
            },

        ]
    }
})

const foxes = [1, 2, 3, 4, 5].map((bunny) => {
    return {
        name: `fox${bunny}`,
        components: [
            ...foxComponents,
            {
                type: 'SpriteComponent',
                config: { resourceName: 'fox_sprite', ...defaultAnimalsSpriteConfig }
            },
            {
                type: 'TransformComponent',
                config: { position: { x: 150 + (bunny * 20), y: 300 }, size: { x: 32, y: 32 } }
            },
            {
                type: 'HungerComponent'
            },
        ]
    }
})

export const level_config: ILevelConfig = {
    assets: {
        images: [
            {
                name: 'player',
                src: Sprites.playerSprite
            },
            {
                name: 'npc1',
                src: Sprites.npc1Sprite,
            },
            {
                name: 'npc2',
                src: Sprites.npc2Sprite,
            },
            {
                name: 'map_sprite',
                src: Tiles.mapSpriteSheet
            },
            {
                name: 'bunny_sprite',
                src: Sprites.rabbitSprite
            },
            {
                name: 'fox_sprite',
                src: Sprites.foxSprite
            },
            {
                name: 'boar_sprite',
                src: Sprites.boarSprite
            },
            {
                name: 'deer_sprite',
                src: Sprites.deerSprite
            },
            {
                name: 'bird_sprite',
                src: Sprites.birdSprite
            }
        ]
    },
    map_config: {
        spritesheetName: 'map_sprite',
        walls: MapsSpots.collision,
        width: MapsSpots.belowWorld[0].length * 32,
        height: MapsSpots.belowWorld.length * 32,
        tile_size: { width: 32, height: 32 },
        maps: [
            {
                name: 'bellow_world',
                spots: MapsSpots.belowWorld,
                order: 0,
            },
            {
                name: 'world',
                spots: MapsSpots.world,
                order: 1,
            },
            {
                name: 'above_world',
                spots: MapsSpots.aboveWorld,
                order: 3,
            }
        ],
    },
    entities: [
        {
            name: 'player',
            components: [
                {
                    type: 'SpriteComponent',
                    config: { resourceName: 'player', ...defaultCaracterSpriteConfig }
                },
                {
                    type: 'TransformComponent',
                    config: { position: { x: 150, y: 500 }, size: { x: 32, y: 48 } }
                },

                {
                    type: 'ControlledCharacterComponent',
                },
                ...caracterBasicsComponents,
                {
                    type: 'RigidBodyComponent',
                    config: {
                        maxSpeed: 100
                    }
                },
                {
                    type: 'MultiSensorComponent',
                    config: [
                        {
                            name: 'vision',
                            range: 200,
                            fovAngle: 360,
                            requiresLineOfSight: true,
                            filter: (entity: IEntity) => {
                                const rb = entity.getComponent(RigidBodyComponent);
                                return rb?.isStatic === false;
                            }
                        },
                        {
                             name: 'avoidance',
                range: 30,
                requiresLineOfSight: false,
                fovAngle: 360,
                filter: (entity: IEntity) => !entity.getComponent(RigidBodyComponent)
                        }
                    ]
                },
                {
                    type: 'CameraFollowComponent',
                },

            ]
        },
    ]
}
