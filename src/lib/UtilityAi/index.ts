import Component from "../ecs/Component";
import Entity from "../ecs/Entity";

export interface UtiltiyAIArgs{
    entity: Entity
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

export class UtilityAIComponent implements Component {
    behaviors: Behavior[] = [];
    currentBehavior?: Behavior; 
    cooldown?: number;
    lastEvaluationTime?: number
    evaluationInterval?: number

    constructor(behaviors: Behavior[]) {
        this.behaviors = behaviors;
    }
}

export const UtilityCurvesFunctions = {
    linear: (x: number) => x,
    quadratic: (x: number) => x * x,
    inverse: (x: number) => 1 - x,
    sigmoid: (x: number) => 1 / (1 + Math.exp(-10 * (x - 0.5)))
};