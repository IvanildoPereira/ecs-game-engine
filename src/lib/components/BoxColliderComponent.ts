import Component from "@lib/engine/ecs/Component";
import Vector2 from "@lib/systems/Physics/Vector2";

interface BoxColliderConfigs {
    size?: { x: number, y: number };
    offset?: { x: number, y: number };
    isTrigger?: boolean;
}

export default class BoxColliderComponent implements Component {
    size: Vector2;
    offset: Vector2;
    isTrigger: boolean;

    constructor(configs?: BoxColliderConfigs) {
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

    closestPoint(
        point: Vector2,
        position: Vector2
    ): Vector2 {
        const minX = position.x + this.offset.x;
        const minY = position.y + this.offset.y;
        const maxX = minX + this.size.x;
        const maxY = minY + this.size.y;

        return new Vector2(
            Math.max(minX, Math.min(point.x, maxX)),
            Math.max(minY, Math.min(point.y, maxY))
        );
    }
}
