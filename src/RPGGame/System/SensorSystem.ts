import Entity from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import SpatialGrid from "../../lib/SpartialGrid";
import Vector2 from "../../lib/Vector2";
import { RaycastComponent, RigidBodyComponent, SensorComponent, TransformComponent } from "../components/index";
import { raycast } from "../ultis/raycast";

export default class SensorSystem extends System {
    componentsRequired = new Set<Function>([SensorComponent]);
    private spatialGrid: SpatialGrid;

    constructor(spatialGrid: SpatialGrid) {
        super();
        this.spatialGrid = spatialGrid;
    }

    update(): void {
        const entities = this.getSystemEntities();

        for (const entity of entities) {
            const sensor = entity.getComponent(SensorComponent);
            const transform = entity.getComponent(TransformComponent);

            if (!sensor || !transform) continue;

            sensor.detectedEntities = [];

            const range = sensor.detectionRange;

            const rectBound = new TransformComponent({
                position: new Vector2(
                    transform.position.x - range,
                    transform.position.y - range
                ),
                size: new Vector2(range * 2, range * 2)
            });

            const nearbyEntities = this.spatialGrid.getNeighborhoods(rectBound, entity);

            const entitiesToCheck = nearbyEntities.filter(entity => {
                const rb = entity.getComponent(RigidBodyComponent);
                return rb && !rb.isStatic;
            });

            for (const other of entitiesToCheck) {
                if (other === entity) continue;

                const otherTransform = other.getComponent(TransformComponent);
                if (!otherTransform) continue;

                const distance = this.getDistanceIfInRange(transform, otherTransform, range);
                if (distance === null) continue;

                if (sensor.filter && !sensor.filter(other)) continue;

                if (!this.hasLineOfSight(sensor, transform, otherTransform, nearbyEntities)) continue;

                sensor.detectedEntities.push({ entity: other, distance });
            }

            sensor.detectedEntities.sort((a, b) => a.distance - b.distance);
        }
    }

    private hasLineOfSight(
        sensor: SensorComponent,
        fromTransform: TransformComponent,
        toTransform: TransformComponent,
        staticEntities: Entity[],
    ): boolean {
        if (!sensor.requiresLineOfSight) return true;

        const fromCenter = new Vector2(
            fromTransform.position.x + fromTransform.size.x / 2,
            fromTransform.position.y + fromTransform.size.y / 2
        );

        const staticEntitiesCollider = staticEntities.filter(entity => {
            const rb = entity.getComponent(RigidBodyComponent);
            return !rb || rb.isStatic;
        });

        const targetPoints = this.getRaycastPoints(toTransform)

        for (const targetPoint of targetPoints) {
            const direction = targetPoint.clone().subtract(fromCenter).normalize();
            const rayDistance = fromCenter.distance(targetPoint);

            const hit = raycast(
                fromCenter,
                direction,
                rayDistance,
                staticEntitiesCollider
            );

            if (!hit || hit.distance >= rayDistance) return true;
        }

        return false;
    }

    private getRaycastPoints(toTransform: TransformComponent){
        return [
            new Vector2(
                toTransform.position.x + toTransform.size.x / 2,
                toTransform.position.y + toTransform.size.y / 2
            ),
            new Vector2(toTransform.position.x, toTransform.position.y),
            new Vector2(toTransform.position.x + toTransform.size.x, toTransform.position.y),
            new Vector2(toTransform.position.x, toTransform.position.y + toTransform.size.y),
            new Vector2(toTransform.position.x + toTransform.size.x, toTransform.position.y + toTransform.size.y),
        ];
    }

    private getDistanceIfInRange(
        from: TransformComponent,
        to: TransformComponent,
        range: number
    ): number | null {
        const fromCenterX = from.position.x + from.size.x / 2;
        const fromCenterY = from.position.y + from.size.y / 2;
        const toCenterX = to.position.x + to.size.x / 2;
        const toCenterY = to.position.y + to.size.y / 2;

        // Calculate distance between centers
        const dx = toCenterX - fromCenterX;
        const dy = toCenterY - fromCenterY;
        const distSq = dx * dx + dy * dy;
        const rangeSq = range * range;

        // Early exit if out of range (avoids sqrt)
        if (distSq > rangeSq) return null;

        return Math.sqrt(distSq);
    }
}