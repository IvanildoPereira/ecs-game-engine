import { Behavior, UtilityCurvesFunctions } from "@lib/systems/UtilityAi/types";
import { FleeComponent, MultiSensorComponent, RigidBodyComponent, WanderComponent, HungerComponent, IsRunning, TransformComponent, BiologicalComponent, IsAttacking, HealthComponent, PursueComponent, EvadeComponent, FollowComponent, FoodComponent, IsEating } from "../components/index";
import { isAlive } from "@lib/engine/ecs/utils";

export const PredatorBehaviors: Behavior[] = [
    {
        name: 'doing nothing',
        considerations: [
            { name: "relax", score: () => 0.2 }
        ],
        action: ({ entity, ecs }) => {
            const [pursue, rb, bio] = entity.getComponents(PursueComponent, RigidBodyComponent, BiologicalComponent);
            ecs.removeComponent(entity, IsRunning);
            ecs.removeComponent(entity, IsAttacking);
            pursue.target = undefined;
            pursue.weight = 0;
            rb.maxSpeed = bio.baseSpeed;
        }
    },
    {
        name: 'Wandering',
        considerations: [
            { name: "relax", score: () => 0.3 }
        ],
        action: ({ entity, ecs }) => {
            const [wander, rb, bio] = entity.getComponents(WanderComponent, RigidBodyComponent, BiologicalComponent);
            ecs.removeComponent(entity, IsRunning);
            ecs.removeComponent(entity, IsAttacking);
            wander.weight = 0.5;
            rb.maxSpeed = bio.baseSpeed;
        }
    },
    {
        name: "Hunt Prey",
        considerations: [
            {
                name: "Hunger Level",
                score: ({ entity }) => entity.getComponent(HungerComponent).value / 100,
                curve: UtilityCurvesFunctions.sigmoid
            },
            {
                name: "Prey in vision",
                score: ({ entity }) => {
                    const bio = entity.getComponent(BiologicalComponent);
                    const vision = entity.getComponent(MultiSensorComponent)?.getSensor('vision');
                    const target = vision?.detectedEntities.find(d =>
                        bio.eats.includes(d.entity.getComponent(BiologicalComponent)?.specie) ||
                        d.entity.getComponent(FoodComponent) // dead prey counts too
                    );
                    return target ? 0.8 : 0;
                }
            },
            {
                name: "Prey not in attack range",
                score: ({ entity }) => {
                    const pursue = entity.getComponent(PursueComponent);
                    if (!isAlive(pursue.target)) return 1;
                    const dist = entity.getComponent(TransformComponent).getCenter()
                        .distance(pursue.target!.getComponent(TransformComponent).getCenter());
                    return dist >= 30 ? 1 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [multiSensor, pursue, bio, rb] = entity.getComponents(
                MultiSensorComponent, PursueComponent, BiologicalComponent, RigidBodyComponent
            );

            ecs.removeComponent(entity, IsAttacking);

            const vision = multiSensor?.getSensor('vision');
            const deadPrey = vision?.detectedEntities.find(d => d.entity.getComponent(FoodComponent))?.entity;
            const livePrey = vision?.detectedEntities.find(d =>
                bio.eats.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            )?.entity;

            const target = deadPrey ?? livePrey;
            if (!target) return;

            pursue.target = target;
            pursue.weight = 5;
            rb.maxSpeed = bio.maxSpeed;
            ecs.addComponent(entity, new IsRunning());
        }
    },
    {
        name: "Attack Prey",
        considerations: [
            {
                name: "Hunger Level",
                score: ({ entity }) => entity.getComponent(HungerComponent).value / 100,
                curve: UtilityCurvesFunctions.sigmoid
            },
            {
                name: "Target in attack range",
                score: ({ entity }) => {
                    const pursue = entity.getComponent(PursueComponent);
                    if (!isAlive(pursue.target)) return 0;
                    if (pursue.target!.getComponent(FoodComponent)) return 0; // already dead, don't attack
                    const dist = entity.getComponent(TransformComponent).getCenter()
                        .distance(pursue.target!.getComponent(TransformComponent).getCenter());
                    return dist < 30 ? 1 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [pursue, rb, bio] = entity.getComponents(PursueComponent, RigidBodyComponent, BiologicalComponent);

            if (!isAlive(pursue.target)) {
                pursue.target = undefined;
                pursue.weight = 0;
                ecs.removeComponent(entity, IsAttacking);
                return;
            }

            ecs.removeComponent(entity, IsRunning);
            rb.maxSpeed = bio.baseSpeed;
            ecs.addComponent(entity, new IsAttacking());
        }
    },
    {
        name: "Eat Dead Prey",
        considerations: [
            {
                name: "Hunger Level",
                score: ({ entity }) => entity.getComponent(HungerComponent).value / 100,
                curve: UtilityCurvesFunctions.sigmoid
            },
            {
                name: "Dead prey in range",
                score: ({ entity }) => {
                    const pursue = entity.getComponent(PursueComponent);
                    if (!isAlive(pursue.target)) return 0;
                    if (!pursue.target!.getComponent(FoodComponent)) return 0;
                    const dist = entity.getComponent(TransformComponent).getCenter()
                        .distance(pursue.target!.getComponent(TransformComponent).getCenter());
                    return dist < 30 ? 1.5 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const pursue = entity.getComponent(PursueComponent);

            if (!isAlive(pursue.target)) {
                pursue.target = undefined;
                return;
            }

            ecs.removeComponent(entity, IsRunning);
            ecs.removeComponent(entity, IsAttacking);
            ecs.addComponent(entity, new IsEating(pursue.target!));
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
            if (isRunning) ecs.removeComponent(entity, IsRunning)

            if (wanderComponent) {
                wanderComponent.weight = 0.3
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
            const [wanderComponent, rigidBody, isRunning, bio] = entity?.getComponents(WanderComponent, RigidBodyComponent, IsRunning, BiologicalComponent);
            if (isRunning) ecs.removeComponent(entity, IsRunning)

            if (wanderComponent) {
                wanderComponent.weight = 0.5
                rigidBody.maxSpeed = bio.baseSpeed
            }
        }
    },
    {
        name: "Run away from predactors",
        considerations: [
            {
                name: "Proximity to predactors",
                score: ({ entity }) => {
                    const bio = entity.getComponent(BiologicalComponent);
                    const vision = entity.getComponent(MultiSensorComponent)?.getSensor('vision');

                    // Find if any detected entity species is in our 'eats' list
                    const target = vision?.detectedEntities.find(d =>
                        bio.predators.includes(d.entity.getComponent(BiologicalComponent)?.specie)
                    );

                    return target ? 1 : 0;
                }
            },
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
            evadeComponent.weight = 1
            wanderComponent.weight = 2
            /*else {
                flee.targetId = predactor.name
                flee.fleeRadius = 40
                flee.weight = 1
            }*/

            rigidBody.maxSpeed = bio.maxSpeed
            ecs.addComponent(entity, new IsRunning())

        }

    }
];