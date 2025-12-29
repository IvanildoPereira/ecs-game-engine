import { MultiSensorComponent, TransformComponent, BoxColliderComponent, RigidBodyComponent } from "../components/index";
import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";
import Vector2 from "../../lib/Vector2";

export default class SensorDebugger extends BaseDebugger {
    constructor(isActive = true) {
        super(isActive);
    }

    update({ ctx, ecs }: DebuggerArgs): void {
        const entities = ecs?.getEntitiesWithRComponents([MultiSensorComponent, TransformComponent]);
        if (!entities?.length) return;

        ctx.save();
        for (const entity of entities) {
            const multiSensor = entity.getComponent(MultiSensorComponent);
            const transform = entity.getComponent(TransformComponent);
            const center = transform.getCenter();
            
            // Use the 'facing' vector from Transform for the cone direction
            const facingAngle = Math.atan2(transform.facing.y, transform.facing.x);

            for (const [name, sensor] of multiSensor.sensors) {
                // 1. Draw the Vision Cone / Range Circle
                this.drawVisionArea(ctx, center, sensor, facingAngle);
                // 2. Draw lines to detected entities at their closest point
                for (const detection of sensor.detectedEntities) {
                    
                    this.drawDetectionLine(ctx, center, detection.entity, detection.distance);
                }
            }
        }
        ctx.restore();
    }

    private drawVisionArea(ctx: CanvasRenderingContext2D, center: Vector2, sensor: any, facingAngle: number): void {
        ctx.beginPath();
        ctx.lineWidth = 1;
        
        if (sensor.fovAngle >= 360) {
            ctx.arc(center.x, center.y, sensor.range, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(0, 255, 0, 0.5)"; // Green for 360 sensors
            ctx.fillStyle = "rgba(0, 255, 0, 0.02)";
        } else {
            const halfFov = (sensor.fovAngle * Math.PI) / 180 / 2;
            ctx.moveTo(center.x, center.y);
            ctx.arc(center.x, center.y, sensor.range, facingAngle - halfFov, facingAngle + halfFov);
            ctx.lineTo(center.x, center.y);
            ctx.strokeStyle = "rgba(255, 255, 0, 0.5)"; // Yellow for FOV cones
            ctx.fillStyle = "rgba(255, 255, 0, 0.03)";
        }
        
        ctx.fill();
        ctx.stroke();
    }

    private drawDetectionLine(ctx: CanvasRenderingContext2D, origin: Vector2, target: any, distance: number): void {
        const collider = target.getComponent(BoxColliderComponent);
        const transform = target.getComponent(TransformComponent);
        if (!collider || !transform) return;

        const aabb = collider.getAABB(transform.position);

        // Calculate the closest point on the target's collider
        const closestX = Math.max(aabb.minX, Math.min(origin.x, aabb.maxX));
        const closestY = Math.max(aabb.minY, Math.min(origin.y, aabb.maxY));
        const closestPoint = new Vector2(closestX, closestY);

        // Draw Line to the closest point
        ctx.beginPath();
        ctx.setLineDash([4, 2]);
        ctx.moveTo(origin.x, origin.y);
        ctx.lineTo(closestPoint.x, closestPoint.y);
        ctx.strokeStyle = "rgba(255, 0, 0, 0.8)"; // Red for active detection
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw a marker at the point of contact
        ctx.fillStyle = "#ff0000";
        ctx.beginPath();
        ctx.arc(closestPoint.x, closestPoint.y, 3, 0, Math.PI * 2);
        ctx.fill();
    }
}