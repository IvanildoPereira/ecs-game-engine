import { aboveWorld, belowWorld, collision, world } from "./level1_mapspot";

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
    entities: { name: string, components: {type: string, config?: any}[] }[]
}

export const level_config: ILevelConfig = {
    assets: {
        images: [
            {
                name: 'player',
                src: 'assets/sprites/heroPlayer.png'
            },
            {
                name: 'map_sprite',
                src: 'assets/tiles/tuxmon-sample-32px.png'
            }
        ]
    },
    map_config: {
        spritesheetName: 'map_sprite',
        walls: collision,
        width: belowWorld[0].length * 32,
        height: belowWorld.length * 32,
        tile_size: { width: 32, height: 32 },
        maps: [
            {
                name: 'bellow_world',
                spots: belowWorld,
                order: 0,
            },
            {
                name: 'world',
                spots: world,
                order: 1,
            },
            {
                name: 'above_world',
                spots: aboveWorld,
                order: 3,
            }
        ],
    },
    entities: [
        {
            name: 'player',
            components: [
                {
                    type: 'TransformComponent',
                    config: { position: { x: 150, y: 500 }, size: { x: 32, y: 48 } }
                },
                {
                    type: 'RigidBodyComponent',
                },
                {
                    type: 'BoxColliderComponent',
                    config: { size: { x: 25, y: 20 }, offset: { x: 5, y: 28 }, isTrigger: false }
                },
                {
                    type: 'SpriteComponent',
                    config: { resourceName: 'player', sheetColumns: 4, sheetRows: 4, currentFrame: 0, order: 2 }
                },
                {
                    type: 'KeyboardControlledComponent',
                },
                {
                    type: 'StateComponent',
                    config: { initialState: 'STANDING_DOWN' }
                },
                {
                    type: 'AnimationComponent',
                    config: {
                        animations: {
                            'WALKING_DOWN': { startFrame: 1, endFrame: 3, frameTime: 250, loop: true },
                            'WALKING_LEFT': { startFrame: 5, endFrame: 7, frameTime: 250, loop: true },
                            'WALKING_RIGHT': { startFrame: 9, endFrame: 11, frameTime: 250, loop: true },
                            'WALKING_UP': { startFrame: 13, endFrame: 15, frameTime: 250, loop: true },
                            'STANDING_DOWN': { startFrame: 0, endFrame: 0, frameTime: 250, loop: false },
                            'STANDING_RIGHT': { startFrame: 8, endFrame: 8, frameTime: 250, loop: false },
                            'STANDING_UP': { startFrame: 12, endFrame: 12, frameTime: 250, loop: false },
                            'STANDING_LEFT': { startFrame: 4, endFrame: 4, frameTime: 250, loop: false }
                        },
                        initialState: 'STANDING_DOWN'
                    }
                },
                {
                    type: 'CameraFollowComponent',
                }
            ]
        }
    ]
}
