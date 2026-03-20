import System from "../../lib/ecs/System";
import { eventBus } from "../../lib/EventBus";
import { Action } from "../../lib/Inputs/Action";
import Vector2 from "../../lib/Vector2";
import { ArriveComponent, RigidBodyComponent, TransformComponent } from "../components/index";
import { ControlledCharacterComponent } from "../components/index";
import { MouseInputEvent } from "../Events/index";

interface MouseControlSystemConfigs {
    cameraPosition: Vector2
}

export class MouseControlSystem extends System {
    componentsRequired = new Set<Function>([ControlledCharacterComponent]);
    private cameraPosition: Vector2

    constructor(configs: MouseControlSystemConfigs) {
        super();
        this.cameraPosition = configs.cameraPosition
        eventBus.subscribe(MouseInputEvent, (event) => this.handleAction(event.action));
    }

    handleAction(action: Action) {
        const coordinates = this.screenToWorld(action.pos)

        if (action.name === 'MouseLeft') {
            this.getSystemEntities().forEach((entity) => {
                const transform = entity.getComponent(TransformComponent);
                const entityCenter = transform.getCenter();

                const targetPos = new Vector2(
                    coordinates.x - entityCenter.x + transform.position.x,
                    coordinates.y - entityCenter.y + transform.position.y
                );
                this.ecs.addComponent(entity, new ArriveComponent({
                    target: {
                        x: targetPos.x,
                        y: targetPos.y
                    }
                }))
            })
        }
    }

    private screenToWorld(position: Vector2): Vector2 {
        const zoom = 1;
        const worldX = position.x / zoom + this.cameraPosition.x;
        const worldY = position.y / zoom + this.cameraPosition.y;
        return new Vector2(worldX, worldY);
    }

    update(): void {
        const entities = this.getSystemEntities()
        
        for (const entity of entities) {
            const arrivedComponent = entity.getComponent(ArriveComponent);
            if(!arrivedComponent) continue;
            if(arrivedComponent.arrived){
                arrivedComponent.arrived && this.ecs.removeComponent(entity, ArriveComponent)
                entity.getComponent(RigidBodyComponent).velocity.zero()
            }  
        }
    }
}