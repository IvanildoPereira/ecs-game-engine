import ECS from "@lib/engine/ecs/ECS";
import Vector2 from "@lib/systems/Physics/Vector2";
import { FleeComponent, TransformComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class FleeBehavior implements SteeringBehavior {
    componentType = FleeComponent;

    compute({ entity, contextMap, ecs }: HandlerArgs): void {
        const [flee, transform] = entity.getComponents(FleeComponent, TransformComponent);
        if(!flee?.targetId) return;

        const threatPosition = this.getTargetPosition(flee?.targetId, ecs)
        if (!threatPosition) return;

        const toThreat = threatPosition.clone().subtract(transform.position);
        const distance = toThreat.length();
        if (distance > flee.fleeRadius) return;

        const directionAway = toThreat.clone().multiplyScalar(-1).normalize();
        contextMap.addInterest(directionAway, flee.weight);
    }

    private getTargetPosition(targetId: string, ecs: ECS): Vector2 | undefined {
        return Array.from(ecs.getAllEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }
}