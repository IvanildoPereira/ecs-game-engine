import { BoxColliderComponent, MultiSensorComponent, RigidBodyComponent, TransformComponent } from "@lib/components";
import { IEntity } from "@lib/engine/ecs/Entity";
import System from "@lib/engine/ecs/System";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import Vector2 from "@lib/systems/Physics/Vector2";
import { raycast } from "@lib/systems/Physics/raycast";

export default class SensorSystem extends System {
    componentsRequired = new Set<Function>([MultiSensorComponent, TransformComponent]);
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
            const sensorPos = transform.getCenter();
            const forward = transform.facing;

            // --- STEP 1: Find the absolute maximum range ---
            let maxRange = this.getMaxSensorRange(multiSensor);

            if (maxRange <= 0) continue;

            // --- STEP 2: Query Spatial Grid ONCE per entity ---
            const rectBound = this.createBounds(transform, maxRange);
            const allNearby = this.spatialGrid.getNeighborhoods(rectBound, entity);

            const staticBlockers = allNearby.filter(
                (e) => {
                    const rigidBody = e.getComponent(RigidBodyComponent)
                    return !rigidBody || rigidBody.isStatic
                } 
            );

            // --- STEP 3: Process each sensor using the cached neighbors ---
            for (const [_, sensor] of multiSensor.sensors) {
                sensor.detectedEntities.length = 0;
                const rangeSq = sensor.range * sensor.range;

                for (const other of allNearby) {
                    // Pre-filter: skip self and custom logic
                    if (other === entity) continue;
                    if (sensor.filter && !sensor.filter(other)) continue;

                    const otherTransform = other.getComponent(TransformComponent);
                    const otherBoxCollider = other.getComponent(BoxColliderComponent);
                    if (!otherTransform || !otherBoxCollider) continue;



                    // A. Distance Check (Point-to-AABB)
                    const distSq = this.getDistanceSqToCollider(sensorPos, otherTransform, otherBoxCollider);
                    if (distSq === null || distSq > rangeSq) continue;

                    // B. FOV Check
                    if (sensor.fovAngle < 360) {
                        //behind-me rejection                    
                        //const toTarget = otherTransform.getCenter().subtract(sensorPos);
                        //if (toTarget.dot(forward) <= 0) continue;

                        if (!this.isInFOV(sensorPos, forward, otherTransform, sensor.fovAngle, sensor.fovLimit)) {
                            continue;
                        }
                    }

                    // C. Line of Sight (Raycast)
                    const distance = Math.sqrt(distSq);
                    if (sensor.requiresLineOfSight &&
                        !this.hasLineOfSight(sensorPos, otherTransform, distance, staticBlockers)) {
                        continue;
                    }

                    sensor.detectedEntities.push({ entity: other, distance });
                }

                // Sort results to the closest
                sensor.detectedEntities.sort((a, b) => a.distance - b.distance);
            }
        }
    }

    private getMaxSensorRange(multiSensor: MultiSensorComponent): number {
        let max = 0;
        for (const sensor of multiSensor.sensors.values()) {
            if (sensor.range > max) max = sensor.range;
        }
        return max;
    }

    private getDistanceSqToCollider(
        origin: Vector2,
        targetTansform: TransformComponent,
        targetBoxCollider: BoxColliderComponent
    ): number | null {
        const closestPoint = targetBoxCollider.closestPoint(
            origin,
            targetTansform.position
        );

        return closestPoint.subtract(origin).lengthSq();
    }

    private isInFOV(
        origin: Vector2,
        forward: Vector2,
        targetTransform: TransformComponent,
        fovAngle: number,
        fovLimit?: number,
    ): boolean {
        const toTarget = targetTransform
            .getCenter()
            .subtract(origin);

        if (toTarget.lengthSq() === 0) return true;

        const dir = toTarget.normalize();
        const dot = forward.dot(dir);

        const limit = fovLimit ?? Math.cos((fovAngle * 0.5) * Math.PI / 180);

        return dot >= limit;
    }

    private hasLineOfSight(origin: Vector2, targetTransform: TransformComponent, dist: number, blockers: IEntity[]): boolean {
        const targetCenter = targetTransform.getCenter();
        const dir = targetCenter.clone().subtract(origin).normalize();

        const hit = raycast(origin, dir, dist, blockers);
        return !hit || hit.distance >= dist;
    }

    private createBounds(transform: TransformComponent, range: number): any {
        const center = transform.getCenter();

        return {
            position: new Vector2(
                center.x - range,
                center.y - range
            ),
            size: new Vector2(
                range * 2,
                range * 2
            )
        };
    }
}