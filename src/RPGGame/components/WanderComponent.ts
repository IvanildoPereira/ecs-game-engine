import Component from "../../lib/ecs/Component";

export interface WanderConfig {
    speed: number;           // Base movement speed
    circleDistance?: number;  // How far in front the wander circle is
    circleRadius?: number;    // Radius of the wander circle
    angleChange?: number;     // Max angle change per update
    weight?: number
}

export default class WanderComponent extends Component {
    public speed: number;
    public circleDistance: number;
    public circleRadius: number;
    public angleChange: number;
    public wanderAngle: number = 0;
    public weight: number

    constructor(config: WanderConfig) {
        super();
        this.speed = config.speed;
        this.circleDistance = config.circleDistance ?? 30;
        this.circleRadius = config.circleRadius ?? 10;
        this.angleChange = config.angleChange ?? 0.5;
        this.weight = config.weight ?? 0.3
    }
}
