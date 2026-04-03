import Component from "@lib/engine/ecs/Component";
import { IEntity } from "@lib/engine/ecs/Entity";

interface PursueComponentConfigs{
    target?: IEntity;
    prediction?: number
    weight?: number
}

export default class PursueComponent implements Component {
    public target?: IEntity;
    public weight: number
    public prediction: number

    constructor(configs: PursueComponentConfigs) {
        this.target = configs.target;
        this.prediction = configs.prediction ?? 1
        this.weight = configs.weight ?? 0
    }
}
