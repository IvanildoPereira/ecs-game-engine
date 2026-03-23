import Component from "@lib/engine/ecs/Component";

interface FollowComponentConfigs{
    targetId?: string;
    speed?: number
    weight?: number
}

export default class FollowComponent implements Component {
    public targetId?: string;
    public speed: number;
    public weight: number

    constructor(configs: FollowComponentConfigs) {
        this.targetId = configs.targetId;
        this.speed = configs?.speed ?? 1;
        this.weight = configs.weight ?? 0
    }
}
