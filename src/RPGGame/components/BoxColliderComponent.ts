import Component from "../../lib/ecs/Component";
import Vector2 from "../../lib/Vector2";

interface BoxColliderConfigs {
    size?: {x: number, y: number};       
    offset?: {x: number, y: number};     
    isTrigger?: boolean;
}

export default class BoxColliderComponent extends Component {
    size: Vector2;       
    offset: Vector2;     
    isTrigger: boolean;

    constructor(configs?: BoxColliderConfigs) {
        super()
        this.size = new Vector2(configs?.size?.x, configs?.size?.y);
        this.offset = new Vector2(configs?.offset?.x, configs?.offset?.y);
        this.isTrigger = configs?.isTrigger ?? false;
    }

    getAABB(position: Vector2) {
        return {
            minX: position.x + this.offset.x,
            minY: position.y + this.offset.y,
            maxX: position.x + this.offset.x + this.size.x,
            maxY: position.y + this.offset.y + this.size.y,
        };
    }
}
