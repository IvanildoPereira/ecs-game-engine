import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";
import { TransformComponent, RigidBodyComponent, ContextDebugComponent } from "../components/index";

export default class ContextSteeringDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive);
    }

    update({ ctx, ecs }: DebuggerArgs) {
        if (!ctx || !ecs) return;

        const entities = ecs.getEntitiesWithRComponents([TransformComponent, ContextDebugComponent]);
        if (!entities?.length) return;

        for (const entity of entities) {
            const transform = entity.getComponent(TransformComponent);
            const debug = entity.getComponent(ContextDebugComponent);

            if (!debug || debug.directions.length === 0) continue;
            const origin = transform.getCenter();

            // Draw each sample ray
            // Draw each sample direction (interest and danger separately)
            for (const { dir, interest, danger } of debug.directions) {
                const totalLen = 50;
                const interestLen = totalLen * interest;
                const dangerLen = totalLen * danger;

                // Interest (green)
                if (interest > 0.01) {
                    ctx.lineWidth = 1.5;
                    ctx.strokeStyle = `rgba(0,255,0,${Math.min(interest, 1)})`;
                    ctx.beginPath();
                    ctx.moveTo(origin.x, origin.y);
                    ctx.lineTo(origin.x + dir.x * interestLen, origin.y + dir.y * interestLen);
                    ctx.stroke();
                }

                // Danger (red)
                if (danger > 0.01) {
                    ctx.strokeStyle = `rgba(255,0,0,${Math.min(danger, 1)})`;
                    ctx.beginPath();
                    ctx.moveTo(origin.x, origin.y);
                    ctx.lineTo(origin.x + dir.x * dangerLen, origin.y + dir.y * dangerLen);
                    ctx.stroke();
                }
            }


            // Draw final chosen direction
            if (debug.finalDirection && debug.finalDirection.length() > 0) {
                const finalLen = 60; // longer arrow for clarity
                const finalEnd = origin.clone().add(debug.finalDirection.clone().normalize().multiplyScalar(finalLen));

                ctx.strokeStyle = "cyan";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(origin.x, origin.y);
                ctx.lineTo(finalEnd.x, finalEnd.y);
                ctx.stroke();
                ctx.lineWidth = 1;
            }
        }
    }
}

