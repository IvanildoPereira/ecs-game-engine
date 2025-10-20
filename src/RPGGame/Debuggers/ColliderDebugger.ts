import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";
import { BoxColliderComponent, TransformComponent } from "../components/index";

export default class ColliderDebugger extends BaseDebugger {
    componentsRequired = new Set<Function>([BoxColliderComponent, TransformComponent]);

    constructor(isActive = true) {
        super(isActive);
    }

    update({ctx, ecs}: DebuggerArgs): void {
        ecs?.getEntitiesWithRComponents([BoxColliderComponent, TransformComponent]).forEach((entity) => {
            const transform = entity.getComponent(TransformComponent);
            const collider = entity.getComponent(BoxColliderComponent);

            const aabb = collider.getAABB(transform.position);

            // Fill
            ctx.fillStyle = collider.isTrigger ? "rgba(0,255,0,0.3)" : "rgba(255,0,0,0.3)";
            ctx.fillRect(aabb.minX, aabb.minY, aabb.maxX - aabb.minX, aabb.maxY - aabb.minY);

            // Stroke
            ctx.strokeStyle = collider.isTrigger ? "green" : "red";
            ctx.lineWidth = 1;
            ctx.strokeRect(aabb.minX, aabb.minY, aabb.maxX - aabb.minX, aabb.maxY - aabb.minY);
        });
    }
}
