import Vector2 from "@lib/systems/Physics/Vector2";
import { TransformComponent, WanderComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class WanderBehavior implements SteeringBehavior {
    componentType = WanderComponent

    compute({ entity, contextMap  }: HandlerArgs): void {
        const [wander, transform] = entity.getComponents(WanderComponent, TransformComponent);

        if (!wander) return;

        // Get current movement direction or use facing
        const currentDirection = transform.facing.clone().normalize();

        // Project a circle ahead of the entity
        const circleCenter = currentDirection.clone().multiplyScalar(wander.circleDistance);

        // Update wander angle with random displacement
        wander.wanderAngle += (Math.random() - 0.5) * wander.angleChange;

        // Calculate displacement on circle
        const displacement = new Vector2(
            Math.cos(wander.wanderAngle),
            Math.sin(wander.wanderAngle)
        ).multiplyScalar(wander.circleRadius);

        // Final wander direction
        const wanderDirection = circleCenter.add(displacement);

        //if (wanderDirection.length() < 0.1) return;

        // Add interest toward wander direction
        contextMap.addInterest(wanderDirection.normalize(), wander.weight);
    }
}