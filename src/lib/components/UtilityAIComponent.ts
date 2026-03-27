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
    debbuger = false

    constructor(configs: UtilityAIComponentConfigs, debbuger = false) {
        this.behaviors = configs?.behaviors ?? [];
        this.debbuger = debbuger
    }
}