import { IEntity } from "../../../lib/engine/ecs/Entity";
import { RigidBodyComponent } from "../components";
import { Animations, MapsSpots, Sprites, Tiles } from '../assets'
import { InputBinding } from "@lib/engine/Inputs/InputManager";
export interface ILevelConfig {
    assets?: Record<string, { name: string, src: string }[]>
    map_config: {
        spritesheetName: string;
        width: number;
        height: number;
        tile_size: {
            width: number;
            height: number;
        };
        maps: {
            name: string;
            spots: number[];
            order: number;
        }[];
    };
    inputs?: InputBinding[];
    wildlife?: { species: string, count: number, type: 'plant' | 'animal' }[]
    entities: { name: string, components: { type: string, config?: any }[] }[]
}

const defaultCaracterSpriteConfig = { sheetColumns: 4, sheetRows: 4, currentFrame: 0, order: 2 }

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

const actions: InputBinding[] = [
    {
        action: 'TOGGLE_PAUSE',
        keys: [['KeyP'], ['GP_START']]
    },
    {
        action: 'TOGGLE_STEP_MODE',
        keys: [['KeyO'], ['GP_Y']]
    },
    {
        action: 'NEXT_FRAME',
        keys: [['KeyN'], ['GP_RB']]
    },
    {
        action: 'UP',
        keys: [['KeyW'], ['ArrowUp'], ['GP_DPAD_UP']]
    },
    {
        action: 'LEFT',
        keys: [['KeyA'], ['ArrowLeft'], ['GP_DPAD_LEFT']]
    },
    {
        action: 'DOWN',
        keys: [['KeyS'], ['ArrowDown'], ['GP_DPAD_DOWN']]
    },
    {
        action: 'RIGHT',
        keys: [['KeyD'], ['ArrowRight'], ['GP_DPAD_RIGHT']]
    },
    { action: 'MOVE', keys: [['GP_AXIS_LEFT']] },
    { action: 'PAN', keys: [['MOUSE_LEFT', 'MOUSE_DRAG'], ['GP_AXIS_RIGHT']] },
    { action: 'ZOOM', keys: [['MOUSE_WHEEL']] },
    { action: 'ZOOM_IN', keys: [['GP_LT']] },
    { action: 'ZOOM_OUT', keys: [['GP_RT']] },
    { action: 'DEBUG_LOG', keys: [['ShiftLeft', 'KeyD'], ['GP_LB', 'GP_RB']] }
];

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
                src: Tiles.worldSpriteSheet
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
        width: 40 * 32,
        height: 30 * 32,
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
        ],
    },
    inputs: actions,
    wildlife: [
        { species: 'grass', count: 100, type: 'plant' },
        { species: 'rabbit', count: 20, type: 'animal' },
        { species: 'fox', count: 3, type: 'animal' },
        { species: 'boar', count: 2, type: 'animal' },
        { species: 'deer', count: 10, type: 'animal' },
        { species: 'bird', count: 5, type: 'animal' },
    ],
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
                            fovAngle: 180,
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
