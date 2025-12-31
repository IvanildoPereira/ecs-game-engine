import { IEntity } from "../../../lib/ecs/Entity";
import { PredatorBehaviors, PreyBehaviors } from "../../behaviors/index";
import RigidBodyComponent from "../../components/RigidBodyComponent";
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

export const level_config: ILevelConfig = {
    assets: {
        images: [
            {
                name: 'player',
                src: 'assets/sprites/heroPlayer.png'
            },
            {
                name: 'npc1',
                src: 'assets/sprites/npc1.png',
            },
            {
                name: 'npc2',
                src: 'assets/sprites/npc2.png',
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
                            name: 'avoidance',
                            range: 30,
                            requiresLineOfSight: false,
                            fovAngle: 360,
                            filter: (entity: IEntity) => !entity.getComponent(RigidBodyComponent)
                        },
                    ]
                },
               

            ]
        },
        {
            name: 'np1',
            components: [
                {
                    type: 'SpriteComponent',
                    config: { resourceName: 'npc1', ...defaultCaracterSpriteConfig }
                },
                { type: 'TransformComponent', config: { position: { x: 600, y: 400 }, size: { x: 32, y: 48 } } },
                {
                    type: 'MultiSensorComponent',
                    config: [
                        {
                            name: 'npc_sensor',
                            range: 150,
                            fovAngle: 150,
                            requiresLineOfSight: true,
                            filter: (entity: IEntity) => {
                                const rb = entity.getComponent(RigidBodyComponent);
                                return rb?.isStatic === false;
                            }
                        },
                        {
                            name: 'avoidance',
                            range: 30,
                            fovAngle: 360,
                            requiresLineOfSight: false,
                            filter: (entity: IEntity) => !entity.getComponent(RigidBodyComponent)
                        },
                    ]
                },
                {
                    type: 'HungerComponent'
                },
                {
                    type: 'UtilityAIComponent',
                    config: {
                        behaviors: PredatorBehaviors
                    }
                },
                  {
                    type: 'CameraFollowComponent',
                },
                ...npc_stearing_behaviors,
                ...caracterBasicsComponents
            ]
        },
        {
            name: 'np2',
            components: [
                {
                    type: 'SpriteComponent',
                    config: { resourceName: 'npc2', ...defaultCaracterSpriteConfig }
                },
                {
                    type: 'TransformComponent',
                    config: { position: { x: 400, y: 500 }, size: { x: 32, y: 48 } }
                },
                {
                    type: 'MultiSensorComponent',
                    config: [
                        {
                            name: 'npc_sensor',
                            range: 150,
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
                ...caracterBasicsComponents
            ]
        },

    ]
}
