import Component from "../engine/ecs/Component";
import Vector2 from "../systems/Physics/Vector2";

export interface SteeringRayData {
    dir: Vector2; 
    interest: number;
    danger: number;
}

export default class ContextDebugComponent implements Component {
    public directions: SteeringRayData[] = [];
    public finalDirection: Vector2 = new Vector2(0, 0);

    reset() {
        this.directions = [];
        this.finalDirection.zero();
    }
}