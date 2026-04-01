import { Behavior } from "@lib/systems/UtilityAi/types";
import { FleeComponent, MultiSensorComponent, RigidBodyComponent, WanderComponent, BiologicalComponent, IsAttacking, PursueComponent, EvadeComponent, FoodComponent, IsEating } from "../components/index";
import { isDestroyed } from "@lib/engine/ecs/utils";
import { FoodInRangeConsideration, HungerConsideration, predatorInVisionConsideration, preyInVisionConsideration, targetInAttackRange, WanderingConsideration } from "./considerations";

export const PredatorBehaviors: Behavior[] = [
    {
        name: 'Wandering',
        considerations: [
            WanderingConsideration
        ],
        action: ({ entity, ecs }) => {
            const [wander, rb, bio] = entity.getComponents(WanderComponent, RigidBodyComponent, BiologicalComponent);
            ecs.removeComponent(entity, IsAttacking);
            wander.weight = 0.3;
            rb.maxSpeed = bio.baseSpeed;
        }
    },
    {
        name: "Hunt Food",
        considerations: [
            HungerConsideration,
            preyInVisionConsideration,
        ],
        action: ({ entity }) => {
            const [multiSensor, pursue, bio, rb] = entity.getComponents(
                MultiSensorComponent, PursueComponent, BiologicalComponent, RigidBodyComponent
            );

            const vision = multiSensor?.getSensor('vision');
            const deadPrey = vision?.detectedEntities.find(d => bio.eats.includes(d.entity.getComponent(FoodComponent)?.type))?.entity;
            const livePrey = vision?.detectedEntities.find(d =>
                bio.preys.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            )?.entity;

            const target = deadPrey ?? livePrey;
            if (!target) return;

            pursue.target = target;
            pursue.weight = 0.8;
            rb.maxSpeed = bio.maxSpeed;
        }
    },
    {
        name: "Attack Prey",
        considerations: [
            HungerConsideration,
            targetInAttackRange(30)
        ],
        action: ({ entity, ecs }) => {
            const [pursue, rb, bio] = entity.getComponents(PursueComponent, RigidBodyComponent, BiologicalComponent);

            if (isDestroyed(pursue.target)) {
                pursue.target = undefined;
                pursue.weight = 0;
                ecs.removeComponent(entity, IsAttacking);
                return;
            }

            rb.maxSpeed = bio.baseSpeed;
            ecs.addComponent(entity, new IsAttacking());
        }
    },
    {
        name: "Eat Dead Prey",
        considerations: [
            HungerConsideration,
            FoodInRangeConsideration
        ],
        action: ({ entity, ecs }) => {
            const pursue = entity.getComponent(PursueComponent);

            if (isDestroyed(pursue.target)) {
                pursue.target = undefined;
                return;
            }

            ecs.removeComponent(entity, IsAttacking);
            ecs.addComponent(entity, new IsEating(pursue.target!));
        }
    }
];

export const PreyBehaviors: Behavior[] = [
    {
        name: 'Wandering arround',
        considerations: [
            WanderingConsideration
        ],
        action: ({ entity, ecs }) => {
            const [wanderComponent, rigidBody, bio] = entity?.getComponents(WanderComponent, RigidBodyComponent, BiologicalComponent);

            if (wanderComponent) {
                wanderComponent.weight = 0.3
                rigidBody.maxSpeed = bio.baseSpeed
            }
        }
    },
    {
        name: "Run away from predactors",
        considerations: [
            predatorInVisionConsideration
        ],
        action: ({ entity, ecs }) => {
            const [
                multiSensorComponent,
                evadeComponent,
                wanderComponent,
                rigidBody,
                bio,
                flee
            ] = entity?.getComponents(MultiSensorComponent, EvadeComponent, WanderComponent, RigidBodyComponent, BiologicalComponent, FleeComponent)

            const target = multiSensorComponent?.getSensor('vision')?.detectedEntities.find(d =>
                bio.predators.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            );

            if (!target) return

            const { entity: predactor, distance } = target

            evadeComponent.target = predactor
            evadeComponent.weight = 0.8
            wanderComponent.weight = 0.3

            rigidBody.maxSpeed = bio.maxSpeed
        }

    },
    {
        name: "Hunt Food",
        considerations: [
            HungerConsideration,
            preyInVisionConsideration,
        ],
        action: ({ entity, ecs }) => {
            const [multiSensor, pursue, bio, rb] = entity.getComponents(
                MultiSensorComponent, PursueComponent, BiologicalComponent, RigidBodyComponent
            );

            const vision = multiSensor?.getSensor('vision');
            const deadPrey = vision?.detectedEntities.find(d => bio.eats.includes(d.entity.getComponent(FoodComponent)?.type))?.entity;
            const livePrey = vision?.detectedEntities.find(d =>
                bio.preys.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            )?.entity;

            const target = deadPrey ?? livePrey;
            if (!target) return;

            pursue.target = target;
            pursue.weight = 0.8;
            rb.maxSpeed = bio.maxSpeed;
        }
    },
    {
        name: "Eat Dead Prey",
        considerations: [
            HungerConsideration,
            FoodInRangeConsideration
        ],
        action: ({ entity, ecs }) => {
            const pursue = entity.getComponent(PursueComponent);

            if (isDestroyed(pursue.target)) {
                pursue.target = undefined;
                return;
            }

            ecs.removeComponent(entity, IsAttacking);
            ecs.addComponent(entity, new IsEating(pursue.target!));
        },
        onExit: ({ entity, ecs }) => {
            ecs.removeComponent(entity, IsEating);
        }
    }
    
];