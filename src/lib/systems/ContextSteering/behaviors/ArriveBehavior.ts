import { ArriveComponent, TransformComponent } from "@lib/components/index";
import { HandlerArgs, SteeringBehavior } from "../types";

export class ArriveBehavior implements SteeringBehavior {
    componentType = ArriveComponent

    compute({ entity, contextMap, ecs }: HandlerArgs): void {
        const [arrive, transform] = entity.getComponents(ArriveComponent, TransformComponent);
        if (!arrive || !arrive.target) return;

        const toTarget = arrive.target.clone().subtract(transform.getCenter());
        const distance = toTarget.length();

        if (distance < arrive.arriveRadius) {
            arrive.arrived = true;
            return;
        }

        const direction = toTarget.normalize();
        const strength = arrive.weight * Math.min(1, distance / arrive.arriveRadius);
        contextMap.addInterest(direction, strength);
    }
}