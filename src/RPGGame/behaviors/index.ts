import { Behavior } from "../../lib/UtilityAi/index";
import { FleeComponent, FollowComponent, HungerComponent, IsRunning, MultiSensorComponent, RigidBodyComponent, WanderComponent } from "../components/index";

export const PredatorBehaviors: Behavior[] = [
    {
        name: 'looking for food',
        considerations: [
            {
                name: "Hunger Level",
                score: (args) => args.entity.getComponent(HungerComponent).value / 100,
                curve: (x) => Math.pow(x, 2)
            }
        ],
        action: ({ entity, ecs }) => {
            const [wanderComponent, rigidBody, isRunning] = entity?.getComponents(WanderComponent, RigidBodyComponent, IsRunning);
            //if(isRunning) ecs.removeComponent(entity, IsRunning)

            if (wanderComponent) {
                wanderComponent.weight = 3
                rigidBody.maxSpeed = 50
            }
        }
    },
    {
        name: "Hunt Prey",
        considerations: [
            {
                name: "Hunger Level",
                score: (args) => args.entity.getComponent(HungerComponent).value / 100,
                curve: (x) => Math.pow(x, 2)
            },
            {
                name: "Proximity to Prey",
                score: ({ entity }) => {
                    const foundNpcs = entity?.getComponent(MultiSensorComponent)?.sensors?.get('npc_sensor')?.detectedEntities || []
                    const target = foundNpcs[0]?.entity?.name?.includes('bunny');
                    return target ? 1 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [multiSensor, followComponent, rigidBody] = entity?.getComponents(MultiSensorComponent, FollowComponent, RigidBodyComponent)
            const target = multiSensor?.sensors?.get('npc_sensor')?.detectedEntities[0]?.entity;

            if (target) {
                followComponent.targetId = target.name
                followComponent.weight = 5
                rigidBody.maxSpeed = 100
                ecs.addComponent(entity, new IsRunning())
            }
        }

    }
];

export const PreyBehaviors: Behavior[] = [
    {
        name: 'relaxing arround',
        considerations: [
            {
                name: "Relax",
                score: (args) => 0.5,
            }
        ],
        action: ({ entity, ecs }) => {
            const [wanderComponent, rigidBody, isRunning] = entity?.getComponents(WanderComponent, RigidBodyComponent, IsRunning);
            if(isRunning) ecs.removeComponent(entity, IsRunning)

            if (wanderComponent) {
                wanderComponent.weight = 0
                rigidBody.maxSpeed = 50
            }
        }
    },
    {
        name: 'Wandering arround',
        considerations: [
            {
                name: "Relax",
                score: (args) => 0.5,
            }
        ],
        action: ({ entity, ecs }) => {
            const [wanderComponent, rigidBody, isRunning] = entity?.getComponents(WanderComponent, RigidBodyComponent, IsRunning);
            if(isRunning) ecs.removeComponent(entity, IsRunning)

            if (wanderComponent) {
                wanderComponent.weight = 2.5
                rigidBody.maxSpeed = 50
            }
        }
    },
    {
        name: "Run away from predactors",
        considerations: [
            {
                name: "Proximity to predactors",
                score: ({ entity }) => {
                    const foundNpcs = entity?.getComponent(MultiSensorComponent)?.sensors?.get('npc_sensor')?.detectedEntities || []
                    const target = foundNpcs[0] //foundNpcs.find(npc => npc.entity.getComponent(FollowComponent)?.targetId === entity.name);
                    return target ? 1 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [
                multiSensorComponent,
                fleeComponent,
                wanderComponent,
                rigidBody
            ] = entity?.getComponents(MultiSensorComponent, FleeComponent, WanderComponent, RigidBodyComponent)

            const foundNpcs = multiSensorComponent?.sensors?.get('npc_sensor')?.detectedEntities || [];
            const target = foundNpcs[0]?.entity;

            if (target) {
                fleeComponent.fleeRadius = multiSensorComponent?.sensors?.get('npc_sensor')?.range ?? 20
                fleeComponent.targetId = target.name
                fleeComponent.weight = 5
                wanderComponent.weight = 8
                rigidBody.maxSpeed = 100
                ecs.addComponent(entity, new IsRunning())
            }
        }

    }
];