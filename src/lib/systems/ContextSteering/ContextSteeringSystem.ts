import { ComponentClass, IEntity } from "@lib/engine/ecs/Entity";
import System from "@lib/engine/ecs/System";
import Vector2 from "@lib/systems/Physics/Vector2";
import {
    TransformComponent,
    RigidBodyComponent,
    ContextDebugComponent,
} from "@lib/components/index";
import { ContextMap } from "./ContextMap";
import { BehaviorConfig, SteeringBehavior } from "./types";

export default class ContextSteeringSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent]);

    private behaviors: Map<ComponentClass<any>, BehaviorConfig> = new Map();
    private contextMap: ContextMap;

    constructor(
        behaviors: Array<{ strategy: SteeringBehavior, autoReset?: boolean }>,
        numDirections: number = 16
    ) {
        super();
        this.contextMap = new ContextMap(numDirections);
        for (const reg of behaviors) {
            this.behaviors.set(reg.strategy.componentType, {
                handler: reg.strategy.compute.bind(reg.strategy),
                autoResetWeight: reg.autoReset ?? true
            });
        }
    }

    update(): void {
        for (const entity of this.getSystemEntities()) {
            const transform = entity.getComponent(TransformComponent);
            const rigidbody = entity.getComponent(RigidBodyComponent);
            if (!transform || !rigidbody) continue;

            // Reset context map for this entity
            this.contextMap.reset();

            // Process all active behaviors - they modify the context map
            let totalWeight = 0;
            for (const [behaviorComponent, config] of this.behaviors) {
                const component = entity.getComponent(behaviorComponent);
                const componentWeight = component?.weight ?? 0;
                if (!component || componentWeight <= 0) continue;

                config.handler({
                    entity,
                    contextMap: this.contextMap,
                    ecs: this.ecs
                });

                totalWeight += componentWeight;

                if (config.autoResetWeight) {
                    component.weight = 0;
                }

            }

            // If no behaviors are active, skip steering
            if (totalWeight <= 0) continue;

            // Resolve the best direction from context map
            const bestDirection = this.contextMap.getAverageDirection();
            // Apply steering
            if (bestDirection.length() > 0) {
                const smoothedDir = rigidbody.velocity.clone().normalize().multiplyScalar(0.3)
                    .add(bestDirection.multiplyScalar(0.7));
                rigidbody.velocity = smoothedDir.normalize().multiplyScalar(rigidbody.maxSpeed);
            }

            this.contextMap.normalize()

            this.debug(entity, bestDirection)
        }
    }

    private debug(entity: IEntity, finalDir: Vector2 | null) {
        const debugComp = entity.getComponent(ContextDebugComponent);
        const { directions, danger, interest } = this.contextMap
        if (debugComp) {
            // Clear and fill with current frame data
            debugComp.directions = directions.map((dir, i) => ({
                dir: dir.clone(),
                interest: interest[i],
                danger: danger[i]
            }));
            debugComp.finalDirection = finalDir?.clone() || new Vector2();
        }
    }
}