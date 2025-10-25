import System from "../../lib/ecs/System";
import { Behavior, UtilityAIComponent, UtiltiyAIArgs } from "../../lib/UtilityAi/index";

export default class UtilityAiSystem extends System {
    componentsRequired = new Set<Function>([UtilityAIComponent]);

    update(dt: number): void {
        const entities = this.getSystemEntities()
        for (const entity of entities){
            const ai = entity.getComponent(UtilityAIComponent);
            if (!ai) continue;

            const now = Date.now();
            
            if (ai.lastEvaluationTime &&
                now - ai.lastEvaluationTime < (ai.evaluationInterval ?? 100)) {
                continue;
            }

            const scores = ai.behaviors.map(behavior => ({
                behavior,
                score: this.scoreBehavior(behavior, { entity })
            }));

            const best = scores.reduce((a, b) => a.score > b.score ? a : b);

            if (best.score > 0.1) {
                ai.currentBehavior = best.behavior;
                best.behavior.action({ entity });
            }

            ai.lastEvaluationTime = now;
        }
    }

    private scoreBehavior(behavior: Behavior, args: UtiltiyAIArgs): number {
        return behavior.considerations.reduce((total, c) => {
            const raw = c.score(args);
            const curved = c.curve ? c.curve(raw) : raw;
            const weighted = Math.pow(curved, c.weight ?? 1);
            return total * weighted;
        }, 1);
    }
}
