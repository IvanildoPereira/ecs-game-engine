import Entity from "../../ecs/Entity";
import System from "../../ecs/System";
import { eventBus } from "../../lib/EventBus";
import { Action } from "../../lib/Inputs/Action";
import Vector2 from "../../lib/Vector2";
import { KeyboardControlledComponent } from "../components/KeyboardControlledComponent";
import StateComponent from "../components/StateComponent";
import TransformComponent from "../components/TransformComponent";
import { KeyBoardEvent } from "../Events/index";

export class KeyboardControlSystem extends System {
    componentsRequired = new Set<Function>([KeyboardControlledComponent, TransformComponent, StateComponent]);

    constructor() {
        super();
        eventBus.subscribe(KeyBoardEvent, (event) => this.onKeyPressed(event));
    }

    onKeyPressed({ action }: KeyBoardEvent) {
        this.getSystemEntities().forEach((entity) => this.handleAction(entity, action));
    }

    handleAction(entity: Entity, action: Action) {
        const transform = entity.getComponent(TransformComponent)
        const state = entity.getComponent(StateComponent)

        const isStartAction = action.type === 'START'

        if (action.name === 'UP') {
            isStartAction && transform.position.add(new Vector2(0, -2))
            state.changeState(isStartAction ? 'WALKING_UP' : 'STANDING_UP')

        }
        else if (action.name === 'DOWN') {
            isStartAction && transform.position.add(new Vector2(0, 2))
            state.changeState(isStartAction ? 'WALKING_DOWN' : 'STANDING_DOWN')
        }
        else if (action.name === 'LEFT') {
            isStartAction && transform.position.add(new Vector2(-2, 0))
            state.changeState(isStartAction ? 'WALKING_LEFT' : 'STANDING_LEFT')
        }
        else if (action.name === 'RIGHT') {
            isStartAction && transform.position.add(new Vector2(2, 0))
            state.changeState(isStartAction ? 'WALKING_RIGHT' : 'STANDING_RIGHT')
        }
    }

    update(): void { }
}