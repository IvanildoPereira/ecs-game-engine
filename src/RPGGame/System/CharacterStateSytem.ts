import System from "../../lib/ecs/System";
import { RigidBodyComponent, StateComponent, TransformComponent } from "../components/index";
export default class CharacterStateSytem extends System {
    componentsRequired = new Set<Function>([StateComponent, TransformComponent, RigidBodyComponent]);

    constructor() {
        super();
    }

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const transform = entity.getComponent(TransformComponent)
            const state = entity.getComponent(StateComponent)
            const velocity = entity.getComponent(RigidBodyComponent)?.velocity?.length() > 0
            this.updateCharacterState(transform, state, velocity)
        })
    }

    updateCharacterState(transform: TransformComponent, state: StateComponent, isWalking: boolean) {
        const { x, y } = transform.facing;

        if (!isWalking) {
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