import System from "@lib/engine/ecs/System";
import Vector2 from "@lib/systems/Physics/Vector2";
import { CameraFollowComponent, TransformComponent } from "../components/index";

interface CameraMovementSystemConfigs {
    ctx: CanvasRenderingContext2D;
    worldWidth: number;
    worldHeight: number;
}

export class CameraMovementSystem extends System {
    componentsRequired = new Set<Function>([TransformComponent, CameraFollowComponent]);
    cameraPosition = new Vector2(0, 0);
    zoom: number = 1
    worldWidth: number;
    worldHeight: number;
    ctx: CanvasRenderingContext2D;

    constructor({ ctx, worldWidth, worldHeight }: CameraMovementSystemConfigs) {
        super();
        this.ctx = ctx as CanvasRenderingContext2D;
        this.worldWidth = worldWidth;
        this.worldHeight = worldHeight;
    }

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const transform = entity.getComponent(TransformComponent)
            this.cameraFollow(transform)
        })
    }

    cameraFollow(transform: TransformComponent) {
        const targetX = transform.position.x + transform.size.x / 2;
        const targetY = transform.position.y + transform.size.y / 2;

        const camWidth = this.ctx.canvas.width / this.zoom;
        const camHeight = this.ctx.canvas.height / this.zoom;

        // Define camera edges (trigger zones)
        const leftEdge = this.cameraPosition.x + camWidth * 0.25;
        const rightEdge = this.cameraPosition.x + camWidth * 0.75;
        const topEdge = this.cameraPosition.y + camHeight * 0.25;
        const bottomEdge = this.cameraPosition.y + camHeight * 0.75;

        // Move camera only if target crosses edges
        if (targetX < leftEdge) {
            this.cameraPosition.x = Math.max(0, targetX - camWidth * 0.25);
        }
        if (targetX > rightEdge) {
            this.cameraPosition.x = Math.min(this.worldWidth - camWidth, targetX - camWidth * 0.75);
        }
        if (targetY < topEdge) {
            this.cameraPosition.y = Math.max(0, targetY - camHeight * 0.25);
        }
        if (targetY > bottomEdge) {
            this.cameraPosition.y = Math.min(this.worldHeight - camHeight, targetY - camHeight * 0.75);
        }
    }

    render() {
        const { ctx } = this;

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.scale(this.zoom, this.zoom);
        ctx.translate(-this.cameraPosition.x, -this.cameraPosition.y);
    }

}