import { SeparationComponent, TransformComponent } from "@lib/components/index";
import { IEntitySearcher, HandlerArgs, SteeringBehavior } from "../types";

export class SeparationBehavior implements SteeringBehavior {
    componentType = SeparationComponent;

    constructor(private searcher: IEntitySearcher) {}

    compute = ({ entity, contextMap, ecs }: HandlerArgs): void => {
        const [separation, transform] = entity.getComponents(SeparationComponent, TransformComponent);
        if (!separation || !transform) return;

        const neighbors = this.searcher.find(entity, ecs);
        if (neighbors.length === 0) return;

        for (const neighbor of neighbors) {
            const neighborTransform = neighbor.getComponent(TransformComponent);
            if (!neighborTransform) continue;

            const away = transform.position.clone().subtract(neighborTransform.position);
            const distance = away.length();

            if (distance === 0 || distance > separation.radius) continue;

            const strength = separation.weight * (1 - distance / separation.radius);
            contextMap.addInterest(away.normalize(), strength * .2);
            contextMap.addDanger(away.normalize().multiplyScalar(-1), strength);
        }
    }
}