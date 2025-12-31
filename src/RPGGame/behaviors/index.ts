import { Behavior } from "../../lib/UtilityAi/index";
import { FleeComponent, FollowComponent, HungerComponent, MultiSensorComponent, WanderComponent } from "../components/index";
import { FleeComponent2, WanderComponent2 } from "../components/steerings";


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
        action: ({ entity }) =>{
            const wanderComponent = entity?.getComponent(WanderComponent);

            if(wanderComponent){
                wanderComponent.weight = 3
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
                    const target = foundNpcs[0];
                    return target ? 1  : 0;
                }
            }
        ],
        action: ({ entity }) => {
            const target = entity?.getComponent(MultiSensorComponent)?.sensors?.get('npc_sensor')?.detectedEntities[0]?.entity;
            const followComponent = entity?.getComponent(FollowComponent);
            
            if(target){
                followComponent.targetId = target.name
                followComponent.weight = 5
            }
        }

    }
];

export const PreyBehaviors: Behavior[] = [
    {
        name: 'Wandering arround',
        considerations: [
            {
                name: "Relax",
                score: (args) => 0.5,
            }
        ],
        action: ({ entity }) =>{
            const wanderComponent = entity?.getComponent(WanderComponent);

            if(wanderComponent){
               wanderComponent.weight = 2.5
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
                    return target ? 1  : 0;
                }
            }
        ],
        action: ({ entity }) => {
            const foundNpcs = entity?.getComponent(MultiSensorComponent)?.sensors?.get('npc_sensor')?.detectedEntities || [];
            const target = foundNpcs[0]?.entity;
            const fleeComponent = entity?.getComponent(FleeComponent);
             const wanderComponent = entity?.getComponent(WanderComponent);

            if(target){
                fleeComponent.fleeRadius = entity?.getComponent(MultiSensorComponent)?.sensors?.get('npc_sensor')?.range ?? 20
                fleeComponent.targetId = target.name
                fleeComponent.weight = 5
                wanderComponent.weight = 8
            }
        }

    }
];