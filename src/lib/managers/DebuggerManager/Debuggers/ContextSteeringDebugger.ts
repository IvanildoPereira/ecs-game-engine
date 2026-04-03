import { BaseDebugger, DebuggerArgs } from "../index";
import { TransformComponent, ContextDebugComponent } from "@lib/components/index";
import Vector2 from "@lib/math/Vector2";

export default class ContextSteeringDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive);
    }

    update({ ctx, ecs }: DebuggerArgs) {
        if (!ctx || !ecs || !this.isActive) return;

        // Query entities that have context data
        const entities = ecs.getEntitiesWithRComponents([TransformComponent, ContextDebugComponent]);

        for (const entity of entities) {
            const transform = entity.getComponent(TransformComponent);
            const debug = entity.getComponent(ContextDebugComponent);


            if (!debug || !debug.directions || debug.directions.length === 0) continue;


            const origin = transform.getCenter();
            const baseRadius = 40;

            let maxInterest = 0;
            let maxDanger = 0;
            for (const data of debug.directions) {
                if (data.interest > maxInterest) maxInterest = data.interest;
                if (data.danger > maxDanger) maxDanger = data.danger;
            }

            // 1. Draw Interest and Danger rays
            for (const data of debug.directions) {
                const { dir, interest, danger } = data;
                const normInterest = maxInterest > 0 ? interest / maxInterest : 0;
                const normDanger = maxDanger > 0 ? danger / maxDanger : 0;

                // Draw Interest (Green)
                if (normInterest > 0) {
                    this.drawLine(ctx, origin, dir, normInterest * baseRadius, "rgba(0, 255, 100, 0.7)", 2);
                }

                // Draw Danger (Red) - Drawn slightly thinner or offset if they overlap
                if (normDanger > 0) {
                    this.drawLine(ctx, origin, dir, normDanger * baseRadius, "rgba(255, 50, 50, 0.7)", 2);
                }
            }

            // 2. Draw Final Chosen Result (Cyan)
            // Draw final chosen direction
            if (debug.finalDirection && debug.finalDirection.lengthSq() > 0.01) {
                const displayRadius = 50; // Set this to the exact length you want on screen

                // We clone and normalize so the length is always 1, 
                // then multiply by our desired display length
                const normalizedDir = debug.finalDirection.clone().normalize();

                const finalEnd = new Vector2(
                    origin.x + normalizedDir.x * displayRadius,
                    origin.y + normalizedDir.y * displayRadius
                );

                ctx.strokeStyle = "cyan";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(origin.x, origin.y);
                ctx.lineTo(finalEnd.x, finalEnd.y);
                ctx.stroke();

                // Optional: Draw the arrowhead at the end of the 50px line
                this.drawArrowHead(ctx, origin, finalEnd, "cyan");
            }
        }
    }

    private drawLine(ctx: CanvasRenderingContext2D, origin: Vector2, dir: Vector2, length: number, color: string, width: number) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(origin.x + dir.x * length, origin.y + dir.y * length);
        ctx.stroke();
    }

    private drawArrowHead(ctx: CanvasRenderingContext2D, from: Vector2, to: Vector2, color: string) {
        const headLength = 8;
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(to.x, to.y);
        ctx.lineTo(to.x - headLength * Math.cos(angle - Math.PI / 6), to.y - headLength * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(to.x - headLength * Math.cos(angle + Math.PI / 6), to.y - headLength * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
    }
}