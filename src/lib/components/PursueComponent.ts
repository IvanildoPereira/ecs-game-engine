import Component from "@lib/engine/ecs/Component";
import { IEntity } from "@lib/engine/ecs/Entity";

interface PursueComponentConfigs{
    target?: IEntity;
    maxPredictionTime?: number
    weight?: number
}

export default class PursueComponent implements Component {
    public target?: IEntity;
    public weight: number
    public maxPredictionTime: number

    constructor(configs: PursueComponentConfigs) {
        this.target = configs.target;
        this.maxPredictionTime = configs.maxPredictionTime ?? 1
        this.weight = configs.weight ?? 0
    }
}
