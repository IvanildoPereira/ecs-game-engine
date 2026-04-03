import { PursueComponent, TransformComponent, RigidBodyComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class PursueBehavior implements SteeringBehavior {
  componentType = PursueComponent;

  compute({ entity, contextMap }: HandlerArgs): void {
    const [pursue, transform, rigidbody] = entity.getComponents(
      PursueComponent,
      TransformComponent,
      RigidBodyComponent
    );

    if (!pursue.target) return;

    const [targetTr, targetRb] = pursue.target.getComponents(
      TransformComponent,
      RigidBodyComponent
    );

    const toTarget = targetTr.position.clone().subtract(transform.position);
    const distance = toTarget.length();

    const lookahead = (distance / rigidbody.maxSpeed) * pursue.prediction;
    const futurePos = targetTr.position
      .clone()
      .add(targetRb.velocity.clone().multiplyScalar(lookahead));

    const directionTo = futurePos
      .clone()
      .subtract(transform.position)
      .normalize();

    contextMap.addInterest(directionTo, pursue.weight);
  }
}