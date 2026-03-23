import Component from "../engine/ecs/Component";
import Vector2 from "../systems/Physics/Vector2";
import { RaycastHit } from "@lib/systems/Physics/raycast";

export type RayConfig = {
  origin: Vector2;
  direction: Vector2;
  maxDistance: number;
  hitInfo?: RaycastHit;
};

export default class RaycastComponent implements Component {
  public rays: RayConfig[];

  constructor(configs: RayConfig[] = []) {
    this.rays = configs.map(config => ({
      origin: config.origin ?? new Vector2(0, 0),
      direction: config.direction,
      maxDistance: config.maxDistance,
      hitInfo: config.hitInfo
    }));
  }

  addRay(ray: RayConfig) {
    this.rays.push({
      origin: ray.origin ?? new Vector2(0, 0),
      direction: ray.direction,
      maxDistance: ray.maxDistance,
      hitInfo: ray.hitInfo
    });
  }
}
