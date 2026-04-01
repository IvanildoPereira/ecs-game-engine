import Component from "@lib/engine/ecs/Component";
import Vector2 from "@lib/math/Vector2";

interface ArriveComponentConfigs {
    target?: { x: number, y: number };
    arriveRadius?: number;
    weight?: number;
    arrived?: boolean
}

export default class ArriveComponent implements Component {
    public target?: Vector2;
    public arriveRadius: number;
    public weight: number
    public arrived: boolean

    constructor(configs: ArriveComponentConfigs) {
        this.target = configs.target ? new Vector2(configs.target.x, configs.target.y) : undefined;
        this.arriveRadius = configs?.arriveRadius ?? 30;
        this.weight = configs.weight ?? 0
        this.arrived = configs.arrived ?? false
    }
}
