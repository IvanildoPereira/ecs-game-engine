import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";
import RaycastComponent, { RayConfig } from "../components/RaycastComponent";

export default class RaycastDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive)
    }

    update({ ctx, ecs }: DebuggerArgs) {
        if (!ctx || !ecs) return;

        const entities = ecs.getEntitiesWithRComponents([RaycastComponent]);
        //console.log(entities)
        if (!entities?.length) return;


        for (const entity of entities) {
            const raycast = entity.getComponent(RaycastComponent);
            if (!raycast) continue;

            for (const ray of raycast.rays) {
                this.drawRay(ctx, ray)
            }
        }
    }

    drawRay(ctx: CanvasRenderingContext2D, raycast: RayConfig) {
        const { origin, direction, hitInfo, maxDistance } = raycast;

        // Compute where the ray ends
        const end = hitInfo
            ? hitInfo.point.clone()
            : origin.clone().add(direction.clone().normalize().multiplyScalar(maxDistance));

        // --- Draw the ray line ---
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(end.x, end.y);
        ctx.strokeStyle = hitInfo ? "red" : "lime";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // --- Draw the origin ---
        ctx.beginPath();
        ctx.arc(origin.x, origin.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "cyan";
        ctx.fill();

        // --- Draw the hit point ---
        if (hitInfo) {
            ctx.beginPath();
            ctx.arc(hitInfo.point.x, hitInfo.point.y, 3, 0, Math.PI * 2);
            ctx.fillStyle = "yellow";
            ctx.fill();
        }

        // --- Optional: Draw a label with info ---
        /*ctx.font = "10px monospace";
        ctx.fillStyle = "#fff";
        ctx.fillText(
            `Hit: ${hitInfo ? "Yes" : "No"}`,
            end.x + 5,
            end.y - 5
        );*/

        // Optional console debug
        //console.log(`Raycast: origin(${origin.x},${origin.y}) → dir(${direction.x},${direction.y}) hit=${!!hitInfo}`);
    }
}
