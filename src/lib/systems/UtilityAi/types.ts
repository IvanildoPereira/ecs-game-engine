import ECS from "@lib/engine/ecs/ECS";
import { IEntity } from "@lib/engine/ecs/Entity";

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
    onExit?: (args: UtiltiyAIArgs) => void;
}

export const UtilityCurvesFunctions = {
    linear: (x: number) => x,
    quadratic: (x: number) => x * x,
    inverse: (x: number) => 1 - x,
    sigmoid: (x: number) => 1 / (1 + Math.exp(-10 * (x - 0.5)))
};