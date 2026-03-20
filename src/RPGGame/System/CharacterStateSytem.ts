import System from "../../lib/ecs/System";
import { IsRunning, RigidBodyComponent, StateComponent, TransformComponent } from "../components/index";
export default class CharacterStateSytem extends System {
    componentsRequired = new Set<Function>([StateComponent, TransformComponent, RigidBodyComponent]);

    constructor() {
        super();
    }

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const [ state, transform, rb, isRunning ] = entity.getComponents(
                StateComponent,
                TransformComponent,
                RigidBodyComponent,
                IsRunning
            )

            let action = "STANDING";
            let interruptible = true;

            if (rb.velocity.length() > 0.1) {
                action = isRunning ? "RUNNING" : "WALKING" ;
            }

            const dir = this.getDirectionSuffix(transform.facing);
            const nextStateKey = action === "DIE" ? "DIE" : `${action}_${dir}`;

            state.changeState(nextStateKey, interruptible);
        })
    }

    private getDirectionSuffix(facing: {x: number, y: number}): string {
        const angle = Math.atan2(facing.y, facing.x);
        if (angle > -Math.PI / 4 && angle <= Math.PI / 4) return "RIGHT";
        if (angle > Math.PI / 4 && angle <= 3 * Math.PI / 4) return "DOWN";
        if (angle <= -Math.PI / 4 && angle > -3 * Math.PI / 4) return "UP";
        return "LEFT";
    }
}