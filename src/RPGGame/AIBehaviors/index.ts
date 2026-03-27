import { Behavior, UtilityCurvesFunctions } from "@lib/systems/UtilityAi/types";
import { FleeComponent, MultiSensorComponent, RigidBodyComponent, WanderComponent, HungerComponent, IsRunning, TransformComponent, BiologicalComponent, IsAttacking, HealthComponent, PursueComponent, EvadeComponent, FollowComponent } from "../components/index";

export const PredatorBehaviors: Behavior[] = [
    {
        name: 'doing nothing',
        considerations: [
            {
                name: "relax",
                score: (args) => 0.2,
            }
        ],
        action: ({ entity, ecs }) => {
            
        }
    },
    {
        name: 'Wandering arround',
        considerations: [
            {
                name: "Relax",
                score: (args) => 0.2,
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
        name: "Hunt Prey",
        considerations: [
            {
                name: "Hunger Level",
                score: (args) => {
                    return args.entity.getComponent(HungerComponent).value / 100

                },
                curve: UtilityCurvesFunctions.sigmoid
            },
            {
                name: "Identify Edible Prey",
                score: ({ entity }) => {
                    const bio = entity.getComponent(BiologicalComponent);
                    const vision = entity.getComponent(MultiSensorComponent)?.getSensor('vision');

                    // Find if any detected entity species is in our 'eats' list
                    const target = vision?.detectedEntities.find(d =>
                        bio.eats.includes(d.entity.getComponent(BiologicalComponent)?.specie)
                    );

                    return target ? 1 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [multiSensor, pursue, bio, rb] = entity.getComponents(
                MultiSensorComponent, PursueComponent, BiologicalComponent, RigidBodyComponent,
            );

            ecs.removeComponent(entity, IsAttacking)

            const target = multiSensor?.getSensor('vision')?.detectedEntities.find(d =>
                bio.eats.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            )?.entity;

            if (target) {
                pursue.target = target;
                pursue.weight = 5;
                rb.maxSpeed = bio.maxSpeed;
                ecs.addComponent(entity, new IsRunning());
            }
        }
    },
    {
        name: "Attack Prey",
        considerations: [
            {
                name: "Is Current Target in Range",
                score: ({ entity }) => {
                    const pursue = entity.getComponent(PursueComponent);

                    // If we aren't following anyone, we can't attack them
                    if (!pursue.target) return 0;

                    const dist = entity.getComponent(TransformComponent).getCenter().distance(
                        pursue.target.getComponent(TransformComponent).getCenter()
                    );

                    // Only attack if our CHOSEN target is close (e.g., 25 pixels)
                    return dist < 30 ? 1.5 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [pursue] = entity.getComponents(
                PursueComponent
            );

            pursue.weight = 5


            const target = pursue.target

            if (target && target?.getComponent(HealthComponent).value <= 0) {
                pursue.target = undefined
            }

            ecs.addComponent(entity, new IsAttacking())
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