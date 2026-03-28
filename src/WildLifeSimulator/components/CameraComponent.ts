import Component from "@lib/engine/ecs/Component";
import Vector2 from "@lib/systems/Physics/Vector2";

export interface ICameraConfigs {
  zoom: {
    min: number;
    max: number;
    speed: number;
    lerp: number;
  };
  pan: {
    speed: number;
    lerp: number;
  };
  follow: {
    lerp: number;
    deadzone: number;
  };
}

export const DefaultCameraConfig: ICameraConfigs = {
  zoom: { min: 0.25, max: 4, speed: 0.002, lerp: 8 },
  pan: { speed: 15, lerp: 12 },
  follow: { lerp: 2, deadzone: 0.25 }
};

export enum CameraMode { IDLE, PAN, FOLLOW }

export default class CameraComponent implements Component {
  public mode: CameraMode = CameraMode.FOLLOW;
  public zoom: number = 1;
  public targetZoom: number = 1;
  public lastInputPos = new Vector2();

  public viewport: Vector2;
  public worldSize: Vector2;
  public config: ICameraConfigs;

  constructor(options: {
    viewport: Vector2;
    worldSize: Vector2;
    zoom?: number;
    mode?: CameraMode;
    config?: ICameraConfigs;
  }) {
    this.viewport = options.viewport;
    this.worldSize = options.worldSize;
    this.zoom = options.zoom ?? 1;
    this.targetZoom = this.zoom;
    this.mode = options.mode ?? CameraMode.FOLLOW;
    this.config = options.config ?? DefaultCameraConfig;
  }

  get viewSize(): Vector2 {
    return this.viewport.clone().divideScalar(this.zoom);
  }

  public screenToWorld(screenPos: Vector2, cameraTransform: Vector2): Vector2 {
    return screenPos.clone()
      .divideScalar(this.zoom)
      .add(cameraTransform);
  }

  public worldToScreen(worldPos: Vector2, cameraTransform: Vector2): Vector2 {
    return worldPos.clone()
      .subtract(cameraTransform)
      .multiplyScalar(this.zoom);
  }
}