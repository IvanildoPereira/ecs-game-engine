import System, { SystemContext } from "@lib/engine/ecs/System";
import { RigidBodyComponent, TransformComponent } from "@lib/components/index";
export default class PhysicsSystem extends System {
  componentsRequired = new Set<Function>([RigidBodyComponent, TransformComponent]);

  update({ deltaTime }: SystemContext): void {
    this.getSystemEntities().forEach((entity) => {
      const rb = entity.getComponent(RigidBodyComponent);
      const transform = entity.getComponent(TransformComponent);

      if (rb.isStatic) return;

      // Update velocity based on acceleration
      rb.velocity.add(rb.acceleration.clone().multiplyScalar(deltaTime));

      // Clamp velocity to maxSpeed
      if (rb.velocity.length() > rb.maxSpeed) {
        rb.velocity.normalize().multiplyScalar(rb.maxSpeed);
      }

      if (rb.velocity.lengthSq() > 0.0001) {
        transform.facing = rb.velocity.clone().normalize();
      }

      // Apply velocity to position
      transform.position.add(rb.velocity.clone().multiplyScalar(deltaTime));

      // Clear acceleration for next frame
      rb.acceleration.zero();
    });
  }
}
