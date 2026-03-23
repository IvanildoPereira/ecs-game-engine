import Component from "@lib/engine/ecs/Component";

interface FleeComponentConfig{
    targetId?: string,
    fleeRadius?: number
    weight?: number
}

export default class FleeComponent implements Component {
    public targetId?: string;
    public fleeRadius: number;
    public weight: number

    constructor(configs: FleeComponentConfig) {
        this.targetId = configs.targetId; 
        this.fleeRadius = configs.fleeRadius ?? 20;
        this.weight = configs.weight ?? 0
    }
}
