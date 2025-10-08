import { TransformComponent } from "../../ecs/components/index";
import { SpriteComponent } from "../../ecs/components/Sprite/SpriteComponent";
import Entity from "../../ecs/Entity";
import System from "../../ecs/System";
import { eventBus } from "../../lib/EventBus";
import { Action } from "../../lib/Inputs/Action";
import Vector2 from "../../lib/Vector2";
import { KeyboardControlledComponent } from "../components/KeyboardControlledComponent";
import { KeyBoardEvent } from "../Events/index";

export class KeyboardControlSystem extends System {
    componentsRequired = new Set<Function>([KeyboardControlledComponent, TransformComponent, SpriteComponent]);

    constructor() {
        super();
        eventBus.subscribe(KeyBoardEvent, (event) => this.onKeyPressed(event));
    }

    onKeyPressed({ action }: KeyBoardEvent) {
        this.getSystemEntities().forEach((entity) => this.handleAction(entity, action));
    }

    handleAction(entity: Entity, action: Action) {
        const transform = entity.getComponent(TransformComponent)
        const sprite = entity.getComponent(SpriteComponent)

        const isStartAction = action.type === 'START'

        if (action.name === 'UP') {
            isStartAction && transform.position.add(new Vector2(0, -1))
            sprite.animations?.play(isStartAction ? 'walkUp' : 'standUp')
        }
        else if (action.name === 'DOWN') {
            isStartAction && transform.position.add(new Vector2(0, 1))
            sprite.animations?.play(isStartAction ? 'walkDown' : 'standDown')
        }
        else if (action.name === 'LEFT') {
            isStartAction && transform.position.add(new Vector2(-1, 0))
            sprite.animations?.play(isStartAction ? 'walkLeft' : 'standLeft')
        }
        else if (action.name === 'RIGHT') {
            isStartAction && transform.position.add(new Vector2(1, 0))
            sprite.animations?.play(isStartAction ? 'walkRight' : 'standRight')
        }
    }

    update(): void { }
}