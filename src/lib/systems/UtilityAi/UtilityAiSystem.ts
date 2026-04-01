import { UtilityAIComponent } from "@lib/components";
import System, { SystemContext } from "@lib/engine/ecs/System";
import { Behavior, UtiltiyAIArgs } from "./types";

export default class UtilityAiSystem extends System {
    componentsRequired = new Set<Function>([UtilityAIComponent]);

    public update({ deltaTime }: SystemContext): void {
        const entities = this.getSystemEntities()
        for (const entity of entities) {
            const ai = entity.getComponent(UtilityAIComponent);
            if (!ai) continue;

            ai.currentBehavior?.action({ entity, ecs: this.ecs })

            ai.lastEvaluationTime += deltaTime;

            if (ai.lastEvaluationTime < (ai.evaluationInterval ?? 0.5)) continue;
            
            ai.lastEvaluationTime = 0;

            if (ai.behaviors.length === 0) {
                continue;
            }

            const scores = ai.behaviors.map(behavior => {
                const s = this.scoreBehavior(behavior, { entity, ecs: this.ecs });
                ai.lastScores.set(behavior.name, s);
                return { behavior, score: s };
            });

            const best = scores.reduce((a, b) => a.score > b.score ? a : b);

            if (best.score > 0.1 && best.behavior !== ai.currentBehavior) {
                ai.currentBehavior?.onExit?.({ entity, ecs: this.ecs })
                ai.currentBehavior = best.behavior;
            }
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
