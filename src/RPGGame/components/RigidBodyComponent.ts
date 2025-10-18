import Component from "../../lib/ecs/Component";
import Vector2 from "../../lib/Vector2";

type RigidBodyConfigs = {
    velocity?: {x: number, y: number},
    acceleration?: {x: number, y: number},
    isStatic?: boolean,
    mass?: number
    maxSpeed?: number
}

export default class RigidBodyComponent extends Component {
    public velocity: Vector2;
    public isStatic: boolean;
    public mass: number;
    public maxSpeed: number;
    public acceleration: Vector2;

    constructor(configs?: RigidBodyConfigs) { 
        super();
        this.velocity = new Vector2(configs?.velocity?.x, configs?.velocity?.y);
        this.isStatic = configs?.isStatic ?? false;
        this.maxSpeed = configs?.maxSpeed ?? 50;
        this.mass = configs?.mass ?? 1;
        this.acceleration = new Vector2(configs?.acceleration?.x, configs?.acceleration?.y);
    }
}