import Component from "../../lib/ecs/Component";

interface FollowComponentConfigs{
    targetId: string;
    speed?: number
}

export default class FollowComponent extends Component {
    public targetId: string;
    public speed: number;

    constructor(configs: FollowComponentConfigs) {
        super();
        this.targetId = configs.targetId;
        this.speed = configs?.speed ?? 1;
    }
}
