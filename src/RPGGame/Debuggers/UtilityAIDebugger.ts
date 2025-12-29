import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";
import { UtilityAIComponent } from "../../lib/UtilityAi/index";
import TransformComponent from "../components/TransformComponent"; // Assuming you have this

export default class UtilityAIDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive);
    }

    update({ ctx, ecs }: DebuggerArgs) {
        if (!ctx || !ecs) return;

        // Get all entities that have a Utility AI
        const entities = ecs.getEntitiesWithRComponents([UtilityAIComponent, TransformComponent]);
        
        for (const entity of entities) {
            const ai = entity.getComponent(UtilityAIComponent);
            const transform = entity.getComponent(TransformComponent);
            if (!ai || !transform) continue;

            this.drawUtilityInfo(ctx, ai, transform.position);
        }
    }

    private drawUtilityInfo(ctx: CanvasRenderingContext2D, ai: UtilityAIComponent, pos: { x: number, y: number }) {
        const x = pos.x + 20; // Offset to the right of the entity
        let y = pos.y - 20;   // Start above the entity

        ctx.font = "bold 12px monospace";
        
        // 1. Draw "Brain" Header
        ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
        ctx.fillRect(x - 5, y - 15, 150, (ai.behaviors.length * 15) + 20);
        
        ctx.fillStyle = "#00ffff";
        ctx.fillText("🧠 Utility AI", x, y);
        y += 15;

        // 2. Iterate through behaviors and draw their scores
        for (const behavior of ai.behaviors) {
            const isCurrent = ai.currentBehavior?.name === behavior.name;
            const behaviorScore = ai.lastScores.get(behavior.name)
            
            // Highlight the active behavior in green/gold, others in white/gray
            ctx.fillStyle = isCurrent ? "#00ff00" : "#bbbbbb";
            ctx.font = isCurrent ? "bold 11px monospace" : "10px monospace";
            
            ctx.fillText(`${behavior.name} ${behaviorScore}`, x, y);
            
            y += 12;
        }
    }
}