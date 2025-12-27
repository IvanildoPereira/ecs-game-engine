import { MultiSensorComponent, TransformComponent } from "../components/index";
import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";

export default class SensorDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive)
    }

    update({ ctx, ecs }: DebuggerArgs): void {
        const entities = ecs?.getEntitiesWithRComponents([MultiSensorComponent, TransformComponent]);
        if (!entities?.length) return;

        for (const entity of entities) {
            const multiSensor = entity.getComponent(MultiSensorComponent);
            const transform = entity.getComponent(TransformComponent);
            if (!multiSensor || !transform) continue;

            for (const [_, sensor] of multiSensor.sensors) {

                const { x, y } = transform.getCenter();
                const range = sensor.range;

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
                    ctx.lineTo(targetTransform.getCenter().x, targetTransform.getCenter().y);
                    ctx.strokeStyle = "rgba(0, 255, 100, 0.6)";
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    // Draw detected entity point
                    ctx.beginPath();
                    ctx.fillStyle = "rgba(0, 255, 100, 0.8)";
                    ctx.arc(targetTransform.getCenter().x, targetTransform.getCenter().y, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
    }
}
