import Vector2 from "@lib/systems/Physics/Vector2";
import { TransformComponent, AvoidanceComponent, BoxColliderComponent } from "@lib/components/index";
import { IEntitySearcher, HandlerArgs, SteeringBehavior } from "../types";

export class AvoidanceBehavior implements SteeringBehavior {
    componentType = AvoidanceComponent

    constructor(private searcher: IEntitySearcher) {}

    compute({ entity, contextMap, ecs }: HandlerArgs): void {
        const [avoidance, transform] = entity.getComponents(AvoidanceComponent, TransformComponent);
        const obstacles = this.searcher.find(entity, ecs);

        if (!avoidance || obstacles.length === 0) return;

        const origin = transform.getCenter();

        for (const detected of obstacles) {
            const otherTransform = detected.getComponent(TransformComponent);
            const box = detected.getComponent(BoxColliderComponent);
            if (!box || !otherTransform) continue;

            // 1. Find the closest point on the obstacle to our current position
            const closestPoint = box.closestPoint(
                origin,
                otherTransform.position
            );

            // 2. Calculate vector to the obstacle
            const toObstacle = closestPoint.subtract(origin);
            const distance = toObstacle.length();

            const sensorRadius = avoidance.radius || 50;

            const distanceToCollider = Math.max(0, 1 - (distance / sensorRadius));

            if (distance > avoidance.radius || distance === 0) continue;

            const strength = distanceToCollider * avoidance.weight

            const dirToObstacle = toObstacle.clone().normalize();

            const forward = transform.facing.clone().normalize();
            const facingDot = Math.max(0, dirToObstacle.dot(forward));

            // Stronger danger when obstacle blocks forward motion
            contextMap.addDanger(
                dirToObstacle,
                strength * (1 + facingDot * 2.0)
            );

            const sideStepDir = new Vector2(-dirToObstacle.y, dirToObstacle.x);

            // Check if we should side-step left or right based on our current heading
            const dot = transform.facing.dot(sideStepDir);
            if (dot < 0) sideStepDir.multiplyScalar(-1);
            contextMap.addInterest(sideStepDir, strength);
        }
    }
}