import Component from "../../ecs/Component";
import Vector2 from "../../lib/Vector2";

type RigidBodyConfigs = {
    velocity?: Vector2,
}

export default class RigidBodyComponent extends Component {
    public velocity: Vector2;

    constructor(configs?: RigidBodyConfigs) { 
        super();
        this.velocity = configs?.velocity ?? new Vector2(0, 0)
    }
}