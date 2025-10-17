import System from "../../lib/ecs/System";
import { RigidBodyComponent, StateComponent } from "../components/index";
export default class CharacterStateSytem extends System {
    componentsRequired = new Set<Function>([StateComponent, RigidBodyComponent]);

    constructor() {
        super();
    }

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const rigidBody = entity.getComponent(RigidBodyComponent)
            const state = entity.getComponent(StateComponent)
            this.updateCharacterState(rigidBody, state)
        })
    }

    updateCharacterState(rb: RigidBodyComponent, state: StateComponent) {
        if (rb.velocity.x > 0) state.changeState("WALKING_RIGHT");
        else if (rb.velocity.x < 0) state.changeState("WALKING_LEFT");
        else if (rb.velocity.y > 0) state.changeState("WALKING_DOWN");
        else if (rb.velocity.y < 0) state.changeState("WALKING_UP");
        else if (rb.velocity.x === 0 && rb.velocity.y === 0) {
            // If no movement, set to standing based on last direction
            if (state.current.startsWith("WALK")) {
                const direction = state.current.split("_")[1];
                state.changeState(`STANDING_${direction}`);
            }
        }
    }
}