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
        const { x, y } = rb.velocity;

        if (x === 0 && y === 0) {
            // Idle based on last walk direction
            if (state.current.startsWith("WALK")) {
                const direction = state.current.split("_")[1];
                state.changeState(`STANDING_${direction}`);
            }
            return;
        }
        const angle = Math.atan2(y, x);

        if (angle > -Math.PI / 4 && angle <= Math.PI / 4) state.changeState("WALKING_RIGHT");
        else if (angle > Math.PI / 4 && angle <= 3 * Math.PI / 4) state.changeState("WALKING_DOWN");
        else if (angle <= -Math.PI / 4 && angle > -3 * Math.PI / 4) state.changeState("WALKING_UP");
        else state.changeState("WALKING_LEFT");
    }
}