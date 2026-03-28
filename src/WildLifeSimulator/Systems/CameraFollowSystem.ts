import System, { SystemContext } from "@lib/engine/ecs/System";
import { CameraComponent, CameraFollowComponent, TransformComponent } from "../components/index";
import { CameraMode } from "../components/CameraComponent";
import Vector2 from "@lib/systems/Physics/Vector2";

export class CameraFollowSystem extends System {
  componentsRequired = new Set<Function>([TransformComponent, CameraFollowComponent]);

  update({ deltaTime }: SystemContext): void {
    const cameraEntity = this.ecs.getEntitiesWithRComponents([CameraComponent, TransformComponent])[0];
    const targetEntity = Array.from(this.getSystemEntities())[0];

    if (!cameraEntity || !targetEntity) return;

    const cam = cameraEntity.getComponent(CameraComponent);
    const camTrans = cameraEntity.getComponent(TransformComponent);
    const target = targetEntity.getComponent(TransformComponent);

    if (cam.mode !== CameraMode.FOLLOW) return;

    this.applyFollow(cam, camTrans, target, deltaTime);
  }

  private applyFollow(
    cam: CameraComponent, 
    camTrans: TransformComponent, 
    target: TransformComponent, 
    dt: number
  ): void {
    const view = cam.viewSize;
    
    const targetCenter = target.position.clone()
      .add(target.size.clone().divideScalar(2));

    const desiredPos = targetCenter.subtract(view.clone().divideScalar(2));

    const maxBound = cam.worldSize.clone().subtract(view);
    desiredPos.clamp(new Vector2(0, 0), maxBound);

    const followLerp = Math.min(cam.config.follow.lerp * dt, 1);
    camTrans.position.lerp(desiredPos, followLerp);
  }
}