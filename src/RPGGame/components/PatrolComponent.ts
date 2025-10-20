import Component from "../../lib/ecs/Component";
import Vector2 from "../../lib/Vector2";

export interface PatrolPoint { x: number; y: number; }

interface PatrolComponentConfig{
    patrolPoints: {x: number, y: number}[],
    speed: number
    weight?: number
}

export default class PatrolComponent extends Component {
    public patrolPoints: Vector2[];
    public speed: number;
    public currentIndex: number;
     public weight: number

    constructor(configs: PatrolComponentConfig) {
        super();
        this.patrolPoints = (configs.patrolPoints || []).map((point) => new Vector2(point.x, point.y));
        this.speed = configs.speed ?? 1;
        this.currentIndex = 0;
        this.weight = configs.weight ?? 0.8
    }
}
