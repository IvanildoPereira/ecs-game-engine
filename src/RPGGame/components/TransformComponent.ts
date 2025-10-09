import Component from "../../ecs/Component";
import Vector2 from "../../lib/Vector2";

type trasformConfigs = {
    position: Vector2,
    size: Vector2,
    scale?: number
}

export default class TransformComponent extends Component {
    public position: Vector2;
    public size: Vector2
    public scale: number

    constructor(configs: trasformConfigs) { 
        super();
        this.position = configs.position,
        this.size = configs.size 
        this.scale = configs.scale ?? 1
    }
}