import ECS from "@lib/engine/ecs/ECS";
import Vector2 from "@lib/math/Vector2";
import { ArriveComponent, TransformComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class ArriveBehavior implements SteeringBehavior {
    componentType = ArriveComponent

    compute({ entity, contextMap, ecs }: HandlerArgs): void {
        const [arrive, transform] = entity.getComponents(ArriveComponent, TransformComponent);
        if (!arrive || !arrive.target) return;

        const targetPosition = arrive.target;
        if (!targetPosition) return;

        const toTarget = targetPosition.clone().subtract(transform.position);
        const distance = toTarget.length();
        if (distance < 1) return;

        const direction = toTarget.normalize();
        const strength = arrive.weight * Math.min(1, distance / arrive.arriveRadius);
        contextMap.addInterest(direction, strength);
    }

    private getTargetPosition(targetId: string, ecs: ECS): Vector2 | undefined {
        return Array.from(ecs.getAllEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }
}