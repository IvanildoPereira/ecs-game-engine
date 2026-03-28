import System, { SystemContext } from "@lib/engine/ecs/System";
import { IEntity } from "@lib/engine/ecs/Entity";
import { eventBus } from "@lib/managers/EventBus";
import { Action } from "@lib/engine/Inputs/Action";
import { InputEvent } from "@lib/engine/Inputs/events";
import { CameraComponent, TransformComponent } from "../components";
import { CameraMode } from "../components/CameraComponent";
import Vector2 from "@lib/systems/Physics/Vector2";

export class CameraPanSystem extends System {
  componentsRequired = new Set<Function>([CameraComponent, TransformComponent]);

  constructor() {
    super();
    eventBus.subscribe(InputEvent, ({ action }) => {
      const cameraEntity = this.ecs.getEntitiesWithRComponents([CameraComponent])[0]
      this.processAction(cameraEntity, action);
    });
  }

  private processAction(entity: IEntity, action: Action): void {
    const cam = entity.getComponent(CameraComponent);
    const transform = entity.getComponent(TransformComponent);
    if (!cam || !transform) return;

    this.updateInputState(cam, transform, action);

    switch (action.name) {
      case "PAN": this.handlePan(cam, transform, action); break;
      case "ZOOM": this.handleZoom(cam, transform, action.payload.deltaY, action.position); break;
      case "ZOOM_IN": this.handleZoom(cam, transform, -10); break;
      case "ZOOM_OUT": this.handleZoom(cam, transform, 10); break;
    }
  }

  private updateInputState(cam: CameraComponent, transform: TransformComponent, action: Action): void {
    if (action.name !== "PAN") return;
    if (action.state === "START") {
      cam.mode = CameraMode.PAN;
      cam.lastInputPos = action.position?.clone() ?? transform.position.clone();
    }
    if (action.state === "END") {
      cam.mode = CameraMode.FOLLOW;
    }
  }

  private handlePan(cam: CameraComponent, transform: TransformComponent, action: Action): void {
    if (cam.mode !== CameraMode.PAN || !action.position) return;

    if (action.payload.delta) {
      const delta = action.payload.delta.clone().multiplyScalar(cam.config.pan.speed);
      transform.position.add(delta);
    } else {
      const delta = action.position.clone()
        .subtract(cam.lastInputPos)
        .divideScalar(cam.zoom);
      transform.position.subtract(delta);
    }

    cam.lastInputPos = action.position.clone();
    this.clampPosition(cam, transform, cam.zoom);
  }

  private handleZoom(cam: CameraComponent, transform: TransformComponent, deltaY: number, mousePos?: Vector2 | null): void {
    const prevZoom = cam.targetZoom;
    const zoomAmount = deltaY * cam.config.zoom.speed;
    const worldLimit = Math.max(cam.viewport.x / cam.worldSize.x, cam.viewport.y / cam.worldSize.y);
    const limits = cam.config.zoom;

    cam.targetZoom = Math.max(
      worldLimit,
      Math.min(limits.max, Math.max(limits.min, cam.targetZoom + zoomAmount * cam.targetZoom))
    );

    if (mousePos) {
      const zoomDelta = cam.targetZoom - prevZoom;
      const worldMousePos = mousePos.clone().divideScalar(prevZoom);
      transform.position.add(worldMousePos.multiplyScalar(zoomDelta));
    }

    this.clampPosition(cam, transform, cam.targetZoom);
  }

  private clampPosition(cam: CameraComponent, transform: TransformComponent, zoom: number): void {
    const viewSizeInWorld = cam.viewport.clone().divideScalar(zoom);
    const maxBound = cam.worldSize.clone().subtract(viewSizeInWorld);
    maxBound.x = Math.max(0, maxBound.x);
    maxBound.y = Math.max(0, maxBound.y);
    transform.position.clamp(new Vector2(0, 0), maxBound);
  }

  update({ deltaTime }: SystemContext): void {
    this.getSystemEntities().forEach((entity) => {
      const cam = entity.getComponent(CameraComponent);
      const transform = entity.getComponent(TransformComponent);
      if (!cam || !transform) return;

      const zoomLerp = Math.min(cam.config.zoom.lerp * deltaTime, 1);
      cam.zoom += (cam.targetZoom - cam.zoom) * zoomLerp;

      this.clampPosition(cam, transform, cam.zoom);
    });
  }
}