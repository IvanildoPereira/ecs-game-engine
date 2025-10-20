import Component from "../../lib/ecs/Component";
import Vector2 from "../../lib/Vector2";

interface ArriveComponentConfigs {
    target: { x: number, y: number };
    arriveRadius?: number;
    weight?: number;
    arrived?: boolean
}

export default class ArriveComponent extends Component {
    public target: Vector2;
    public arriveRadius: number;
    public weight: number
    public arrived: boolean

    constructor(configs: ArriveComponentConfigs) {
        super();
        this.target = new Vector2(configs.target.x, configs.target.y);
        this.arriveRadius = configs?.arriveRadius ?? 2;
        this.weight = configs.weight ?? 1.0
        this.arrived = configs.arrived ?? false
    }
}
