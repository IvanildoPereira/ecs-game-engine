import Component from "@lib/engine/ecs/Component";
import Vector2 from "@lib/systems/Physics/Vector2";

interface ArriveComponentConfigs {
    target: { x: number, y: number };
    arriveRadius?: number;
    weight?: number;
    arrived?: boolean
}

export default class ArriveComponent implements Component {
    public target: Vector2;
    public arriveRadius: number;
    public weight: number
    public arrived: boolean

    constructor(configs: ArriveComponentConfigs) {
        this.target = new Vector2(configs.target.x, configs.target.y);
        this.arriveRadius = configs?.arriveRadius ?? 2;
        this.weight = configs.weight ?? 1.0
        this.arrived = configs.arrived ?? false
    }
}
