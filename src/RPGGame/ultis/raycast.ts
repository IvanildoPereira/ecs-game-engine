import Entity from "../../lib/ecs/Entity";
import Vector2 from "../../lib/Vector2";
import { TransformComponent, BoxColliderComponent } from "../components/index";

export type RaycastHit = {
  point: Vector2;
  distance: number;
  entity: Entity;
} | null;

/**
 * Raycast from origin in direction for maxDistance
 * against entities with Transform + BoxCollider.
 */
export function raycast(
  origin: Vector2,
  direction: Vector2,
  maxDistance: number,
  entities: Entity[]
): RaycastHit {
  if (direction.length() === 0) return null;

  const dir = direction.clone().normalize();
  let closestHit: RaycastHit = null;

  for (const entity of entities) {
    const transform = entity.getComponent(TransformComponent);
    const collider = entity.getComponent(BoxColliderComponent);
    if (!transform || !collider) continue;

    const result = rayIntersectsBox(origin, dir, transform, collider, maxDistance);
    if (result && (!closestHit || result.distance < closestHit.distance)) {
      closestHit = { ...result, entity };
    }
  }

  return closestHit;
}

type RaycastResult = {
  point: Vector2;
  distance: number;
} | null;

/**
 * Ray vs AABB intersection.
 */
function rayIntersectsBox(
  origin: Vector2,
  dir: Vector2,
  transform: TransformComponent,
  collider: BoxColliderComponent,
  maxDistance: number
): RaycastResult {
  const pos = transform.position.clone().add(collider.offset);
  const size = collider.size ?? transform.size;

  // Prevent divide-by-zero by clamping direction components
  const invDirX = dir.x !== 0 ? 1 / dir.x : Number.MAX_VALUE;
  const invDirY = dir.y !== 0 ? 1 / dir.y : Number.MAX_VALUE;

  const t1 = (pos.x - origin.x) * invDirX;
  const t2 = (pos.x + size.x - origin.x) * invDirX;
  const t3 = (pos.y - origin.y) * invDirY;
  const t4 = (pos.y + size.y - origin.y) * invDirY;

  const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
  const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

  if (tmax < 0 || tmin > tmax || tmin > maxDistance) return null;

  const distance = tmin < 0 ? tmax : tmin;
  if (distance < 0 || distance > maxDistance) return null;

  const point = origin.clone().add(dir.clone().multiplyScalar(distance));
  return { point, distance };
}
