import Component from "@lib/engine/ecs/Component";
import Vector2 from "@lib/systems/Physics/Vector2";

type trasformConfigs = {
    position: { x: number, y: number },
    size: { x: number, y: number },
    facing?: { x: number, y: number },
    scale?: number
}

export default class TransformComponent implements Component {
    public position: Vector2;
    public size: Vector2
    public facing: Vector2;
    public scale: number

    constructor(configs: trasformConfigs) {
        this.position = new Vector2(configs?.position?.x, configs?.position?.y);
        this.facing = new Vector2(configs?.position?.x, configs?.position?.y);
        this.size = new Vector2(configs?.size?.x, configs?.size?.y);
        this.scale = configs.scale ?? 1;
    }

    getCenter(): Vector2 {
        return this.position.clone().add(new Vector2(this.size.x / 2, this.size.y / 2));
    }
}