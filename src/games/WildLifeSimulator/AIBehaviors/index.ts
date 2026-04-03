import { Behavior } from "@lib/systems/UtilityAi/types";
import { FleeComponent, MultiSensorComponent, RigidBodyComponent, WanderComponent, BiologicalComponent, IsAttacking, PursueComponent, EvadeComponent, FoodComponent, IsEating, TransformComponent } from "../components/index";
import { isDestroyed } from "@lib/engine/ecs/utils";
import { FoodInRangeConsideration, HungerConsideration, predatorInVisionConsideration, preyInVisionConsideration, targetInAttackRange, WanderingConsideration } from "./considerations";
import { wanderBehavior, waterBehaviors } from "./behaviors";

export const PredatorBehaviors: Behavior[] = [
    wanderBehavior,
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
            pursue.weight = 0.5;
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
            const [pursue, rb, transform, bio] = entity.getComponents(PursueComponent, RigidBodyComponent, TransformComponent, BiologicalComponent);

            if (isDestroyed(pursue.target)) {
                pursue.target = undefined;
                pursue.weight = 0;
                ecs.removeComponent(entity, IsAttacking);
                return;
            }

            if(!pursue.target) return

            const direction = pursue.target.getComponent(TransformComponent).position.clone().subtract(transform.position);

            if (direction.lengthSq() > 0) {
                direction.normalize();
                transform.facing = direction;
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
    },
    ...waterBehaviors
];

export const PreyBehaviors: Behavior[] = [
    wanderBehavior,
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
            evadeComponent.weight = 0.7
            wanderComponent.weight = 0.4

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
            pursue.weight = 0.5;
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
    },
    ...waterBehaviors
];