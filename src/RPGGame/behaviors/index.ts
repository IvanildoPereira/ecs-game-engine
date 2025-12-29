import { Behavior } from "../../lib/UtilityAi/index";
import { FleeComponent, FollowComponent, HungerComponent, MultiSensorComponent, WanderComponent } from "../components/index";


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
                followComponent.weight = 1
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
                score: (args) => 0.3,
            }
        ],
        action: ({ entity }) =>{
            const wanderComponent = entity?.getComponent(WanderComponent);

            if(wanderComponent){
               wanderComponent.weight = 1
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
                    const target = foundNpcs.find(npc => npc.entity.getComponent(FollowComponent)?.targetId === entity.name);
                    return target ? 1  : 0;
                }
            }
        ],
        action: ({ entity }) => {
            const foundNpcs = entity?.getComponent(MultiSensorComponent)?.sensors?.get('npc_sensor')?.detectedEntities || [];
            const target = foundNpcs.find(npc => npc.entity.getComponent(FollowComponent)?.targetId === entity.name)?.entity;
            const fleeComponent = entity?.getComponent(FleeComponent);

            if(target){
                fleeComponent.targetId = target.name
                fleeComponent.weight = 1
            }
        }

    }
];