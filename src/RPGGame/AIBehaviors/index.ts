import { Behavior } from "@lib/systems/UtilityAi/types";
import { FleeComponent, FollowComponent, MultiSensorComponent, RigidBodyComponent, WanderComponent, HungerComponent, IsRunning, TransformComponent, BiologicalComponent, IsAttacking, HealthComponent } from "../components/index";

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
            if(isRunning) ecs.removeComponent(entity, IsRunning)
            ecs.removeComponent(entity, new IsAttacking())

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
            const [multiSensor, follow, bio, rb] = entity.getComponents(
                MultiSensorComponent, FollowComponent, BiologicalComponent, RigidBodyComponent, 
            );

            ecs.removeComponent(entity, IsAttacking)

            const target = multiSensor?.getSensor('vision')?.detectedEntities.find(d =>
                bio.eats.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            )?.entity;

            if (target) {
                follow.targetId = target.name;
                follow.weight = 5;
                rb.maxSpeed = bio.maxSpeed; // Use DNA max speed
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
                    const follow = entity.getComponent(FollowComponent);
                    const vision = entity.getComponent(MultiSensorComponent)?.getSensor('vision');

                    // If we aren't following anyone, we can't attack them
                    if (!follow.targetId) return 0;

                    // Find the specific entity we are following in our vision
                    const targetEntry = vision?.detectedEntities.find(d => d.entity.name === follow.targetId);

                    if (!targetEntry) return 0;

                    const dist = entity.getComponent(TransformComponent).getCenter().distance(
                        targetEntry.entity.getComponent(TransformComponent).getCenter()
                    );

                    // Only attack if our CHOSEN target is close (e.g., 25 pixels)
                    return dist < 25 ? 1.5 : 0;
                }
            }
        ],
        action: ({ entity, ecs }) => {
            const [sensor, follow] = entity.getComponents(
                MultiSensorComponent, FollowComponent
            );

            follow.weight = 8;
            const target = sensor.getSensor('vision')?.detectedEntities.find(d => d.entity.name === follow.targetId)?.entity;

            if(!target) return;

            if((target?.getComponent(HealthComponent)?.value ?? 0) <= 0) {
                follow.targetId = undefined
            }

            if(target) ecs.addComponent(entity, new IsAttacking())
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
            if (isRunning) ecs.removeComponent(entity, IsRunning)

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
                fleeComponent,
                wanderComponent,
                rigidBody,
                bio
            ] = entity?.getComponents(MultiSensorComponent, FleeComponent, WanderComponent, RigidBodyComponent, BiologicalComponent)

            const target = multiSensorComponent?.getSensor('vision')?.detectedEntities.find(d =>
                bio.predators.includes(d.entity.getComponent(BiologicalComponent)?.specie)
            )?.entity;

            if (target) {
                fleeComponent.fleeRadius = multiSensorComponent?.getSensor('vision')?.range ?? 20
                fleeComponent.targetId = target.name
                fleeComponent.weight = 5
                wanderComponent.weight = 8
                rigidBody.maxSpeed = 100
                ecs.addComponent(entity, new IsRunning())
            }
        }

    }
];