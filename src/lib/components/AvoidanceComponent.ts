import Component from "@lib/engine/ecs/Component";

interface AvoidanceComponentConfigs{
    radius?: number;
    weight?: number;
}

export default class AvoidanceComponent implements Component{
    public radius: number;
    public weight: number
    
    constructor(configs: AvoidanceComponentConfigs) {
        this.radius = configs.radius ?? 30;
        this.weight = configs.weight ?? 0
    }
}