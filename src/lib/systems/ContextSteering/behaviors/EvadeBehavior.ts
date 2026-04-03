import { EvadeComponent, TransformComponent, RigidBodyComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class EvadeBehavior implements SteeringBehavior {
  componentType = EvadeComponent;

  compute({ entity, contextMap }: HandlerArgs): void {
    const [evade, transform, rigidbody] = entity.getComponents(
      EvadeComponent,
      TransformComponent,
      RigidBodyComponent
    );

    if (!evade.target) return;

    const [threatTr, threatRb] = evade.target.getComponents(
      TransformComponent,
      RigidBodyComponent
    );

    const toThreat = threatTr.position.clone().subtract(transform.position);
    const distance = toThreat.length();

    if (distance > evade.evadeRadius) return;

    const lookahead = (distance / threatRb.maxSpeed) * evade.prediction;
    const futurePos = threatTr.position
      .clone()
      .add(threatRb.velocity.clone().multiplyScalar(lookahead));

    const directionAway = transform.position
      .clone()
      .subtract(futurePos)
      .normalize();

    contextMap.addInterest(directionAway, evade.weight);
  }
}