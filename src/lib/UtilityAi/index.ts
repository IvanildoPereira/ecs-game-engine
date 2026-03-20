import Component from "../ecs/Component";
import ECS from "../ecs/ECS";
import { IEntity } from "../ecs/Entity";

export interface UtiltiyAIArgs{
    entity: IEntity,
    ecs: ECS
}

export interface Consideration {
    name: string;
    score: (args: UtiltiyAIArgs) => number;
    weight?: number;
    curve?: (value: number) => number;
}

export interface Behavior {
    name: string;
    considerations: Consideration[];
    action: (args: UtiltiyAIArgs) => void;
}

interface UtilityAIComponentConfigs{
    behaviors: Behavior[],
}

export class UtilityAIComponent implements Component {
    behaviors: Behavior[];
    currentBehavior?: Behavior; 
    cooldown?: number;
    lastScores: Map<string, number> = new Map();
    lastEvaluationTime?: number
    evaluationInterval?: number

    constructor(configs: UtilityAIComponentConfigs) {
        this.behaviors = configs?.behaviors ?? [];
    }
}

export const UtilityCurvesFunctions = {
    linear: (x: number) => x,
    quadratic: (x: number) => x * x,
    inverse: (x: number) => 1 - x,
    sigmoid: (x: number) => 1 / (1 + Math.exp(-10 * (x - 0.5)))
};