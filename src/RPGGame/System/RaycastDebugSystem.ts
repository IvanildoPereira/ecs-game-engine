import System from "../../lib/ecs/System";
import Vector2 from "../../lib/Vector2";
import { TransformComponent, RigidBodyComponent, AvoidanceComponent } from "../components/index";

export class RaycastDebugSystem extends System {
  componentsRequired = new Set<Function>([TransformComponent, RigidBodyComponent, AvoidanceComponent]);

  update(ctx: CanvasRenderingContext2D) {
    const entities = this.getSystemEntities();

    for (const entity of entities) {
      const transform = entity.getComponent(TransformComponent);
      const rigidbody = entity.getComponent(RigidBodyComponent);
      const avoidance = entity.getComponent(AvoidanceComponent);

      if (!transform || !rigidbody || !avoidance) continue;

      const velocity = rigidbody.velocity.clone();
      if (velocity.length() === 0) continue;

      const forward = velocity.normalize();

      const rayAngles = [0, -Math.PI / 6, Math.PI / 6]; // center, left, right
      const rayColors = ["red", "orange", "orange"];

      const center = transform.position.clone().add(
        new Vector2(transform.size.x / 2, transform.size.y / 2)
      );

      for (let i = 0; i < rayAngles.length; i++) {
        const dir = forward.clone().rotate(rayAngles[i]);
        const end = center.clone().add(dir.multiplyScalar(avoidance.radius));

        ctx.strokeStyle = rayColors[i];
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(center.x, center.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
      }
    }
  }
}
