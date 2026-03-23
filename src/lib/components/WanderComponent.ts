import Component from "@lib/engine/ecs/Component";

export interface WanderConfig {
    circleDistance?: number;  // How far in front the wander circle is
    circleRadius?: number;    // Radius of the wander circle
    angleChange?: number;     // Max angle change per update
    weight?: number
}

export default class WanderComponent implements Component {
    public speed = 0;
    public circleDistance: number;
    public circleRadius: number;
    public angleChange: number;
    public wanderAngle: number = 0;
    public weight: number

    constructor(config: WanderConfig) {
        this.circleDistance = config.circleDistance ?? 3;
        this.circleRadius = config.circleRadius ?? 1,2;
        this.angleChange = config.angleChange ?? 0.5;
        this.weight = config.weight ?? 0
    }
}
