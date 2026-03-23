import { PursueComponent, TransformComponent, RigidBodyComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class PursueBehavior implements SteeringBehavior {
    componentType = PursueComponent;
    private readonly SEEK_THRESHOLD = 25;

    compute({ entity, contextMap }: HandlerArgs): void {
        const [pursue, transform, rigidbody] = entity.getComponents(PursueComponent, TransformComponent, RigidBodyComponent);
        if (!pursue.target) return;

        const [targetTr, targetRb] = pursue.target.getComponents(TransformComponent, RigidBodyComponent);

        const toTarget = targetTr.position.clone().subtract(transform.position);
        const distance = toTarget.length();

        if (distance < this.SEEK_THRESHOLD || targetRb.velocity.length() < 0.1) {
            contextMap.addInterest(toTarget.normalize(), pursue.weight);
            return;
        }

        const prediction = Math.min(distance / rigidbody.maxSpeed, pursue.maxPredictionTime);
        const futurePos = targetTr.position.clone().add(targetRb.velocity.clone().multiplyScalar(prediction));

        contextMap.addInterest(futurePos.subtract(transform.position).normalize(), pursue.weight);
    }
}