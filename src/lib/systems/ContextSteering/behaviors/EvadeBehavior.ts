import { EvadeComponent, TransformComponent, RigidBodyComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class EvadeBehavior implements SteeringBehavior {
    componentType = EvadeComponent;

    compute({ entity, contextMap }: HandlerArgs): void {
        const [evade, transform, rigidbody] = entity.getComponents(EvadeComponent, TransformComponent, RigidBodyComponent);
        if (!evade.target) return;

        const [threatTr, threatRb] = evade.target.getComponents(TransformComponent, RigidBodyComponent);

        const toThreat = threatTr.position.clone().subtract(transform.position);
        const distance = toThreat.length();
        if (distance > evade.evadeRadius) return;

        const prediction = Math.min(distance / rigidbody.maxSpeed, evade.maxPredictionTime);
        const futurePos = threatTr.position.clone().add(threatRb.velocity.clone().multiplyScalar(prediction));

        const directionAway = transform.position.clone().subtract(futurePos).normalize();

        const panicMultiplier = 1 - (distance / evade.evadeRadius);
        const strength = evade.weight * (1 + panicMultiplier * evade.panicIntensity);

        contextMap.addInterest(directionAway, strength);
    }
}