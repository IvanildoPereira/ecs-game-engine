import Component from "../../lib/ecs/Component";

interface FleeComponentConfig{
    targetId: string,
    speed?: number,
    fleeRadius?: number
}

export default class FleeComponent extends Component {
    public targetId: string;
    public speed: number;
    public fleeRadius: number;

    constructor(configs: FleeComponentConfig) {
        super();
        this.targetId = configs.targetId; 
        this.speed = configs.speed ?? 50;
        this.fleeRadius = configs.fleeRadius ?? 150;
    }
}
