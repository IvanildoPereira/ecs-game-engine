import { IEntity } from "@lib/engine/ecs/Entity";
import System from "@lib/engine/ecs/System";
import { eventBus } from "@lib/managers/EventBus";
import { Action } from "@lib/engine/Inputs/Action";
import Vector2 from "@lib/systems/Physics/Vector2";
import { ControlledCharacterComponent, MultiSensorComponent, RigidBodyComponent } from "../components/index";
import { InputEvent } from "@lib/engine/Inputs/events";

export class KeyboardControlSystem extends System {
    componentsRequired = new Set<Function>([ControlledCharacterComponent, RigidBodyComponent]);

    private directions: Record<string, Vector2> = {
        UP: new Vector2(0, -1),
        DOWN: new Vector2(0, 1),
        LEFT: new Vector2(-1, 0),
        RIGHT: new Vector2(1, 0),
    };

    constructor() {
        super();
        eventBus.subscribe(InputEvent, (event) => this.onKeyPressed(event));
    }

    onKeyPressed({ action }: InputEvent) {
        this.getSystemEntities().forEach((entity) => this.handleAction(entity, action));
    }

    handleAction(entity: IEntity, action: Action) {
        const rb = entity.getComponent(RigidBodyComponent);
        if (!rb || rb.isStatic) return;

        if (action.name === "MOVE") {
            this.handleAnalog(rb, action);
            return;
        }

        const dir = this.directions[action.name];

        if (!dir) return;

        if (action.state === "START") {
            rb.velocity.add(dir.clone().multiplyScalar(rb.maxSpeed));
        } else if (action.state === "END") {
            rb.velocity = new Vector2(0, 0);
        }
    }

    update(): void { }

    private handleAnalog(rb: RigidBodyComponent, action: Action): void {
        if (action.state === "HOLD") {
            rb.velocity = action.position!.clone().multiplyScalar(rb.maxSpeed);
        } else if (action.state === "END") {
            rb.velocity = new Vector2(0, 0);
        }
    }
}