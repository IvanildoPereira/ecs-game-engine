import { ComponentClass, IEntity } from "@lib/engine/ecs/Entity";
import System from "@lib/engine/ecs/System";
import Vector2 from "@lib/math/Vector2";
import {
    TransformComponent,
    RigidBodyComponent,
    ContextDebugComponent,
    SteeringComponent,
} from "@lib/components/index";
import { BehaviorConfig, SteeringBehavior } from "./types";

const STEERING_SMOOTHING = 0.1
export default class ContextSteeringSystem extends System {
    componentsRequired = new Set([TransformComponent, RigidBodyComponent, SteeringComponent]);

    private behaviors: Map<ComponentClass<any>, BehaviorConfig> = new Map();

    constructor(
        behaviors: Array<{ strategy: SteeringBehavior, autoReset?: boolean }>,
    ) {
        super();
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
            const steeringComponent = entity.getComponent(SteeringComponent);
            if (!transform || !rigidbody) continue;

            steeringComponent.contextMap.reset();

            for (const [behaviorComponent, config] of this.behaviors) {
                const component = entity.getComponent(behaviorComponent);
                const componentWeight = component?.weight ?? 0;
                if (!component || componentWeight <= 0) continue;

                config.handler({
                    entity,
                    contextMap: steeringComponent.contextMap,
                    ecs: this.ecs
                });

                if (config.autoResetWeight) component.weight = 0;
            }

            const bestDir = steeringComponent.contextMap.getBestDirection();
            const targetVelocity = bestDir.multiplyScalar(rigidbody.maxSpeed);
            rigidbody.velocity.lerp(targetVelocity, STEERING_SMOOTHING);

            this.debug(entity, bestDir);
        }
    }

    private debug(entity: IEntity, finalDir: Vector2 | null) {
        const [steeringComponent, debugComp] = entity.getComponents(SteeringComponent, ContextDebugComponent);
        const { directions, danger, interest } = steeringComponent.contextMap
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