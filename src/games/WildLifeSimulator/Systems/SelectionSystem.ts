import System, { SystemContext } from "@lib/engine/ecs/System";
import { BiologicalComponent, CameraComponent, TransformComponent } from "../components";
import { BoxColliderComponent, SpriteComponent } from "@lib/components";
import { eventBus } from "@lib/managers/EventBus";
import { InputEvent } from "@lib/engine/Inputs/events";
import { CameraFollowComponent } from "../components";
import { IEntity } from "@lib/engine/ecs/Entity";
import { Vector2 } from "@lib/math";

export default class SelectionSystem extends System {
    componentsRequired = new Set<Function>([TransformComponent, BoxColliderComponent, BiologicalComponent]);

    private _hoveredEntity: IEntity | null = null;
    private mouseScreenPos: Vector2 = new Vector2();
    private hoverTimer: number = 0;
    private readonly HOVER_PERSIST = 2000;

    constructor(private cameraEntity: IEntity) {
        super();
        this.setupInputListeners();
    }

    private set hoveredEntity(entity: IEntity | null) {
        if (this._hoveredEntity === entity) return;

        const previous = this._hoveredEntity;
        this._hoveredEntity = entity;

        if (previous) this.syncVisuals(previous);
        if (entity) {
            this.syncVisuals(entity);
            this.hoverTimer = this.HOVER_PERSIST;
        }
    }

    private get hoveredEntity() { return this._hoveredEntity; }

    private setupInputListeners(): void {
        eventBus.subscribe(InputEvent, ({ action }) => {
            if (action.name === "MOUSE_MOVE" && action.position) {
                this.mouseScreenPos = action.position;
                this.hoveredEntity = this.findEntityAtMouse();
            }
            
            if (action.name === "CLICK") this.handleSelection();
        });
    }

    private handleSelection(): void {
        this.ecs.getEntitiesWithRComponents([CameraFollowComponent]).forEach(entity => {
            this.ecs.removeComponent(entity, CameraFollowComponent);
            this.syncVisuals(entity);
        });

        if (this.hoveredEntity) {
            this.ecs.addComponent(this.hoveredEntity, new CameraFollowComponent());
            this.syncVisuals(this.hoveredEntity);
        }
    }

    private syncVisuals(entity: IEntity): void {
        const sprite = entity.getComponent(SpriteComponent);
        if (!sprite) return;

        const isSelected = entity.hasComponent(CameraFollowComponent);
        const isHovered = entity === this.hoveredEntity;


        if (isSelected) {
            sprite.ctxConfigs = { shadowColor: "rgba(100, 200, 255, 0.9)", shadowBlur: 15 };
        } else if (isHovered) {
            sprite.ctxConfigs = { shadowColor: "white", shadowBlur: 10 };
        } else {
            sprite.ctxConfigs = {}; 
        }
    }

    private findEntityAtMouse(): IEntity | null {
        const worldPos = this.getWorldMouse();
        if (!worldPos) return null;

        for (const entity of this.getSystemEntities()) {
            if (this.isMouseOver(entity, worldPos)) return entity;
        }

        return null;
    }

    private isMouseOver(entity: IEntity, worldPos: Vector2): boolean {
        const transform = entity.getComponent(TransformComponent)!;
        const { x, y } = transform.position;
        const { x: w, y: h } = transform.size;

        return worldPos.x >= x && worldPos.x <= x + w &&
               worldPos.y >= y && worldPos.y <= y + h;
    }

    update({ deltaTimeInMs }: SystemContext): void {
        if (this.hoverTimer > 0) {
            this.hoverTimer -= deltaTimeInMs;
            if (this.hoverTimer <= 0) {
                this.hoveredEntity = null;
            }
        }
    }

    private getWorldMouse(): Vector2 | null {
        const cam = this.cameraEntity.getComponent(CameraComponent);
        const trans = this.cameraEntity.getComponent(TransformComponent);
        return (cam && trans) ? cam.screenToWorld(this.mouseScreenPos, trans.position) : null;
    }
}