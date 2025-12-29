import { IEntity } from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import SpatialGrid from "../../lib/SpartialGrid";
import Vector2 from "../../lib/Vector2";
import { MultiSensorComponent, RigidBodyComponent, TransformComponent } from "../components/index";
import { SensorConfig } from "../components/MultiSensorComponent";
import { raycast } from "../../lib/raycast";

export default class SensorSystem extends System {
    componentsRequired = new Set<Function>([MultiSensorComponent]);
    private spatialGrid: SpatialGrid;

    constructor(spatialGrid: SpatialGrid) {
        super();
        this.spatialGrid = spatialGrid;
    }

    update(): void {
        const entities = this.getSystemEntities();

        for (const entity of entities) {
            const multiSensor = entity.getComponent(MultiSensorComponent);
            const transform = entity.getComponent(TransformComponent);

            const maxRange = Array.from(multiSensor.sensors.values())
                .reduce((max, s) => Math.max(max, s.range), 0);

            const rectBound = this.createBounds(transform, maxRange);
            const allNearbyEntities = this.spatialGrid.getNeighborhoods(rectBound, entity);

            // Loop through every sensor defined on this entity
            for (const [_, sensor] of multiSensor.sensors) {
                sensor.detectedEntities = []; // Reset results for this specific sensor

                const range = sensor.range;

                //Filter and Check
                for (const other of allNearbyEntities) {
                    if (other === entity) continue;

                    if (sensor.filter && !sensor.filter(other)) continue;

                    const otherTransform = other.getComponent(TransformComponent);
                    if (!otherTransform) continue;

                    const distance = this.getDistanceIfInRange(transform, otherTransform, range);
                    if (distance === null) continue;

                    // Line of Sight Check
                    if (sensor.requiresLineOfSight &&
                        !this.hasLineOfSight(sensor, transform, otherTransform, allNearbyEntities)) {
                        continue;
                    }

                    sensor.detectedEntities.push({ entity: other, distance });
                }

                // Sort results by distance so AI always sees the closest one first
                sensor.detectedEntities.sort((a, b) => a.distance - b.distance);
            }
        }
    }

    private createBounds(transform: TransformComponent, range: number): TransformComponent {
        return new TransformComponent({
            position: new Vector2(transform.position.x - range, transform.position.y - range),
            size: new Vector2(range * 2, range * 2)
        });
    }

    private hasLineOfSight(
        sensor: SensorConfig,
        fromTransform: TransformComponent,
        toTransform: TransformComponent,
        staticEntities: IEntity[],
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

    private getRaycastPoints(toTransform: TransformComponent) {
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