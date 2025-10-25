import { SensorComponent, TransformComponent } from "../components/index";
import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";

export default class SensorDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive)
    }
    
    update({ctx, ecs}: DebuggerArgs): void {
        const entities = ecs?.getEntitiesWithRComponents([SensorComponent, TransformComponent]);
        if (!entities?.length) return;

        for (const entity of entities) {
            const sensor = entity.getComponent(SensorComponent);
            const transform = entity.getComponent(TransformComponent);
            if (!sensor || !transform) continue;

            const { x, y } = transform.position;
            const range = sensor.detectionRange;

            // --- Range Circle ---
            ctx.beginPath();
            ctx.strokeStyle = "rgba(0, 200, 255, 0.3)";
            ctx.lineWidth = 1.5;
            ctx.arc(x, y, range, 0, Math.PI * 2);
            ctx.stroke();

            // --- Detected Entities ---
            for (const { entity: target, distance } of sensor.detectedEntities) {
                const targetTransform = target.getComponent(TransformComponent);
                if (!targetTransform) continue;

                // Draw line to detected entity
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(targetTransform.position.x, targetTransform.position.y);
                ctx.strokeStyle = "rgba(0, 255, 100, 0.6)";
                ctx.lineWidth = 1;
                ctx.stroke();

                // Draw detected entity point
                ctx.beginPath();
                ctx.fillStyle = "rgba(0, 255, 100, 0.8)";
                ctx.arc(targetTransform.position.x, targetTransform.position.y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
}
