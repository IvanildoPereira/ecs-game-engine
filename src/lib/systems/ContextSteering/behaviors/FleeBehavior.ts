import ECS from "@lib/engine/ecs/ECS";
import Vector2 from "@lib/systems/Physics/Vector2";
import { FleeComponent, TransformComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class FleeBehavior implements SteeringBehavior {
    componentType = FleeComponent
    
    compute({ entity, contextMap, ecs }: HandlerArgs): void {
        const [ flee, transform ] = entity.getComponents(FleeComponent, TransformComponent);
        if(!flee?.targetId) return;

        const threatPosition = this.getTargetPosition(flee?.targetId, ecs)
        if (!threatPosition) return;

        const toThreat = threatPosition.clone().subtract(transform.position);
        const distance = toThreat.length();

        // Only flee if within flee radius
        if (distance > flee.fleeRadius) return;

        // Direction AWAY from threat
        const fleeDirection = toThreat.multiplyScalar(-1).normalize();

        // Stronger panic when closer
        const panicMultiplier = 1 - (distance / flee.fleeRadius);
        const strength = flee.weight * (1 + panicMultiplier * 2.0);

        // Add strong interest in fleeing direction
        contextMap.addInterest(fleeDirection, strength);

        // Add danger toward the threat
        contextMap.addDanger(toThreat.normalize(), strength * 0.5);
    }

    private getTargetPosition(targetId: string, ecs: ECS): Vector2 | undefined {
        return Array.from(ecs.getAllEntities())
            .find(e => e.name === targetId)
            ?.getComponent(TransformComponent)?.position;
    }
}