import { Behavior } from "@lib/systems/UtilityAi/types";
import { ThirstConsideration, WanderingConsideration, WaterInRangeConsideration, WaterInVisionConsideration } from "../considerations";
import { ArriveComponent, MultiSensorComponent, RigidBodyComponent, TransformComponent, WanderComponent } from "@lib/components";
import { BiologicalComponent, IsDrinking, WaterSourceComponent } from "../../components";

export const wanderBehavior: Behavior = {
    name: 'Wandering',
    considerations: [
        WanderingConsideration
    ],
    action: ({ entity, ecs }) => {
        const [wander, rb, bio] = entity.getComponents(WanderComponent, RigidBodyComponent, BiologicalComponent);
        wander.weight = 0.3;
        rb.maxSpeed = bio.baseSpeed;

        rb.maxSpeed = bio.baseSpeed;

        if (rb.velocity.lengthSq() < 0.001) {
            rb.velocity.x = (Math.random() - 0.5) * 0.1;
            rb.velocity.y = (Math.random() - 0.5) * 0.1;
        }
    }
}

export const waterBehaviors: Behavior[] = [
    {
        name: "Seek Water",
        considerations: [
            ThirstConsideration,
            WaterInVisionConsideration,
        ],
        action: ({ entity }) => {
            const [multiSensor, arrive, rb, bio, transform] = entity.getComponents(
                MultiSensorComponent, ArriveComponent, RigidBodyComponent, BiologicalComponent, TransformComponent
            );

            if (arrive.arrived) return;

            const vision = multiSensor?.getSensor('vision');
            const waterTile = vision?.detectedEntities.find(d =>
                d.entity.hasComponent(WaterSourceComponent)
            )?.entity;

            if (!waterTile) return;

            const waterTransform = waterTile.getComponent(TransformComponent);

            arrive.target = waterTransform.getCenter();
            arrive.arriveRadius = (transform.size.x);
            arrive.arrived = false;
            arrive.weight = 0.8;
            rb.maxSpeed = bio.maxSpeed;
        }
    },
    {
        name: "Drink Water",
        considerations: [ThirstConsideration, WaterInRangeConsideration],
        action: ({ entity, ecs }) => {
            const arrive = entity.getComponent(ArriveComponent);
            const transform = entity.getComponent(TransformComponent);

            if (!arrive.target || !transform) return;

            const direction = arrive.target.clone().subtract(transform.position);

            if (direction.lengthSq() > 0) {
                direction.normalize();
                transform.facing = direction;
            }

            if (!entity.hasComponent(IsDrinking)) {
                ecs.addComponent(entity, new IsDrinking());
            }
        },
        onExit: ({ entity, ecs }) => {
            const arrive = entity.getComponent(ArriveComponent);
            if (arrive) {
                arrive.target = undefined;
                arrive.arrived = false;
            }
            ecs.removeComponent(entity, IsDrinking);
        }
    }
]

/*export const foodSeekBehaviors: Behavior[] = [
    {
        name: "Seek Food",
        considerations: [
            HungerConsideration,
        ],
        action: ({ entity }) => {
            const [multiSensor, arrive, rb, bio, transform] = entity.getComponents(
                MultiSensorComponent, ArriveComponent, RigidBodyComponent, BiologicalComponent, TransformComponent
            );

            if (arrive.arrived) return;

            const vision = multiSensor?.getSensor('vision');
            const foundFood = vision?.detectedEntities.find(d =>
                bio.eats.includes(d.entity.getComponent(FoodComponent)?.type)
            )?.entity;

            if (!foundFood) return;

            const foodTransform = foundFood.getComponent(TransformComponent);

            arrive.target = foodTransform.getCenter();
            arrive.arriveRadius = (transform.size.x);
            arrive.arrived = false;
            arrive.weight = 0.8;
            rb.maxSpeed = bio.maxSpeed;
        }
    },
    {
        name: "Drink Water",
        considerations: [HungerConsideration, FoodInRangeConsideration],
        action: ({ entity, ecs }) => {
            const arrive = entity.getComponent(ArriveComponent);
            const transform = entity.getComponent(TransformComponent);

            if (!arrive.target || !transform) return;

            const direction = arrive.target.clone().subtract(transform.position);

            if (direction.lengthSq() > 0) {
                direction.normalize();
                transform.facing = direction;
            }

            if (!entity.hasComponent(IsEating)) {
                ecs.addComponent(entity, new IsDrinking());
            }
        },
        onExit: ({ entity, ecs }) => {
            const arrive = entity.getComponent(ArriveComponent);
            if (arrive) {
                arrive.target = undefined;
                arrive.arrived = false;
            }
            ecs.removeComponent(entity, IsDrinking);
        }
    }
]*/

