import ECS from "@lib/engine/ecs/ECS";
import Vector2 from "@lib/systems/Physics/Vector2";
import { FollowComponent, TransformComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class SeekBehavior implements SteeringBehavior {
    componentType = FollowComponent
    
    compute({ entity, contextMap, ecs }: HandlerArgs): void {
        const [seek, transform] = entity.getComponents(FollowComponent, TransformComponent);
        if(!seek.targetId) return;

        const targetPosition = this.getTargetPosition(seek.targetId, ecs)
        if (!targetPosition) return;

        const toTarget = targetPosition.clone().subtract(transform.position);
        const distance = toTarget.length();

        if (distance < 0.1) return;

        const direction = toTarget.normalize();
        const strength = seek.weight * Math.min(1, distance / 10);

        contextMap.addInterest(direction, strength);
    }

    private getTargetPosition(targetId: string, ecs: ECS): Vector2 | undefined {
        return Array.from(ecs.getAllEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }
}