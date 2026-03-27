import Component from "@lib/engine/ecs/Component";
import { Behavior } from "@lib/systems/UtilityAi/types";

interface UtilityAIComponentConfigs{
    behaviors: Behavior[],
}

export default class UtilityAIComponent implements Component {
    behaviors: Behavior[];
    currentBehavior?: Behavior; 
    cooldown?: number;
    lastScores: Map<string, number> = new Map();
    lastEvaluationTime: number = 0
    evaluationInterval?: number

    constructor(configs: UtilityAIComponentConfigs) {
        this.behaviors = configs?.behaviors ?? [];
    }
}