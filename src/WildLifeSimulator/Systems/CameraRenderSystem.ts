import { TransformComponent } from "@lib/components";
import System from "@lib/engine/ecs/System";
import { CameraComponent } from "../components";

interface CameraRenderSystemConfig {
    ctx: CanvasRenderingContext2D;
}

export default class CameraRenderSystem extends System {
    componentsRequired = new Set<Function>([CameraComponent, TransformComponent]);

    private ctx: CanvasRenderingContext2D;

    constructor({ ctx }: CameraRenderSystemConfig) {
        super();
        this.ctx = ctx;
    }

    update(): void {
    }

    render() {
        const { ctx } = this;

        const entity = Array.from(this.getSystemEntities())[0];
        if (!entity) return;

        const camera = entity.getComponent(CameraComponent);
        const transform = entity.getComponent(TransformComponent);
        if (!camera || !transform) return;
        
        ctx.setTransform(
            camera.zoom, 0,
            0, camera.zoom,
            Math.round(-transform.position.x * camera.zoom),
            Math.round(-transform.position.y * camera.zoom),
        );
    }
}