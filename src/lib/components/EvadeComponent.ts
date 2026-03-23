import Component from "@lib/engine/ecs/Component";
import { IEntity } from "@lib/engine/ecs/Entity";

interface EvadeComponentConfigs{
    target?: IEntity;
    evadeRadius?: number,
    maxPredictionTime?: number,
    panicIntensity?: number;
    weight?: number
}

export default class EvadeComponent implements Component {
    public target?: IEntity;
    public evadeRadius: number;
    public maxPredictionTime: number;
    public panicIntensity: number;
    public weight: number

    constructor(configs: EvadeComponentConfigs) {
        this.target = configs.target;
        this.evadeRadius = configs.evadeRadius ?? 30
        this.panicIntensity = configs.panicIntensity ?? 1;
        this.maxPredictionTime = configs.maxPredictionTime ?? 1
        this.weight = configs.weight ?? 0
    }
}
