import Entity from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import { eventBus } from "../../lib/EventBus";
import { Action } from "../../lib/Inputs/Action";
import Vector2 from "../../lib/Vector2";
import { ControlledCharacterComponent, RigidBodyComponent } from "../components/index";
import { KeyBoardEvent } from "../Events/index";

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
        eventBus.subscribe(KeyBoardEvent, (event) => this.onKeyPressed(event));
    }

    onKeyPressed({ action }: KeyBoardEvent) {
        this.getSystemEntities().forEach((entity) => this.handleAction(entity, action));
    }

    handleAction(entity: Entity, action: Action) {
        const rb = entity.getComponent(RigidBodyComponent);
        if (!rb || rb.isStatic) return;

        const dir = this.directions[action.name];

        if (!dir) return; // only handle movement directions here

        if (action.type === "START") {
            rb.velocity.add(dir.clone().multiplyScalar(rb.maxSpeed));
        } else if (action.type === "END") {
            rb.velocity = new Vector2(0, 0);
        }
    }

    update(): void { }
}