import Vector2 from "@lib/systems/Physics/Vector2";
import { TransformComponent, AvoidanceComponent, BoxColliderComponent } from "@lib/components/index";
import { IEntitySearcher, HandlerArgs, SteeringBehavior } from "../types";

export class AvoidanceBehavior implements SteeringBehavior {
    componentType = AvoidanceComponent

    constructor(private searcher: IEntitySearcher) {}

    compute({ entity, contextMap, ecs }: HandlerArgs): void {
    const [avoidance, transform, box] = entity.getComponents(AvoidanceComponent, TransformComponent, BoxColliderComponent);
    const obstacles = this.searcher.find(entity, ecs);
    if (!avoidance || obstacles.length === 0) return;

    const origin = transform.getCenter();

    for (const detected of obstacles) {
        const otherTransform = detected.getComponent(TransformComponent);
        const box = detected.getComponent(BoxColliderComponent);
        if (!box || !otherTransform) continue;

        const closestPoint = box.closestPoint(origin, otherTransform.position);
        const toObstacle = closestPoint.subtract(origin);
        const distance = toObstacle.length();

        if (distance > avoidance.radius || distance === 0) continue;

        const strength = (1 - distance / avoidance.radius) * avoidance.weight;
        const dirToObstacle = toObstacle.clone().normalize();

        // Just mark danger — nothing else
        contextMap.addDanger(dirToObstacle, strength);
        contextMap.addInterest(dirToObstacle.multiplyScalar(-1), strength * .2);
    }
}
}