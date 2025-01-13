import Vector2 from "../../lib/Vector2";
import Component from "../Component";

export class Position extends Component {
    constructor(public x: number, public y: number) { super(); }
}

type trasformConfigs = {
    position: Vector2,
    size: Vector2
}
export class TransformComponent extends Component {
    public position: Vector2;
    public size: Vector2

    constructor(configs: trasformConfigs) { 
        super();
        this.position = configs.position,
        this.size = configs.size 
    }
}