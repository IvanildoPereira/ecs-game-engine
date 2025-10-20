import Component from "../../lib/ecs/Component";

interface FleeComponentConfig{
    targetId: string,
    speed?: number,
    fleeRadius?: number
    weight?: number
}

export default class FleeComponent extends Component {
    public targetId: string;
    public speed: number;
    public fleeRadius: number;
    public weight: number

    constructor(configs: FleeComponentConfig) {
        super();
        this.targetId = configs.targetId; 
        this.speed = configs.speed ?? 50;
        this.fleeRadius = configs.fleeRadius ?? 150;
        this.weight = configs.weight ?? 1.5
    }
}
