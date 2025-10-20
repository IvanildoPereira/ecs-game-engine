import Component from "../../lib/ecs/Component";
import Vector2 from "../../lib/Vector2";

interface IDirections{
    dir: Vector2,
    interest: number,
    danger: number
}

export default class ContextDebugComponent extends Component {
    public directions: IDirections[] = []
    public finalDirection: Vector2 | null = null
    constructor() {
        super();
    }
}