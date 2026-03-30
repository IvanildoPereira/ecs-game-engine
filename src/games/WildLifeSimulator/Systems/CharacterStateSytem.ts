import System from "../../../lib/engine/ecs/System";
import DamageComponent from "../components/DamageComponent";
import { AnimationComponent, BiologicalComponent, IsAttacking, IsDying, IsRunning, RigidBodyComponent, StateComponent, TransformComponent } from "../components/index";
export default class CharacterStateSytem extends System {
    componentsRequired = new Set<Function>([StateComponent, TransformComponent, RigidBodyComponent]);

    constructor() {
        super();
    }

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const [state, transform, rb, animationComponent, bio, isAttacking, isDying, damageComponent] = entity.getComponents(
                StateComponent,
                TransformComponent,
                RigidBodyComponent,
                AnimationComponent,
                BiologicalComponent,
                IsAttacking,
                IsDying,
                DamageComponent,   
            )
            
            if (!state.canInterrupt) return;

            const dir = this.getDirectionSuffix(transform.facing);
            
            let action = `STANDING_${dir}`;

            if (rb.velocity.length() > 0.1) action = rb.maxSpeed === bio?.maxSpeed ? `RUNNING_${dir}` : `WALKING_${dir}`;
            if (damageComponent) action = `DAMAGING_${dir}`;
            if (isAttacking) action = animationComponent.getAnimation(`ATTACKING_${dir}`) ? `ATTACKING_${dir}` : `RUNNING_${dir}`;
            if (isDying) action = `DYING_${dir}`;

            const canInterrupt = ![`ATTACKING_${dir}`, `DYING_${dir}`].includes(action)

            state.changeState(action, canInterrupt);
        })
    }

    private getDirectionSuffix(facing: { x: number, y: number }): string {
        const angle = Math.atan2(facing.y, facing.x);
        if (angle > -Math.PI / 4 && angle <= Math.PI / 4) return "RIGHT";
        if (angle > Math.PI / 4 && angle <= 3 * Math.PI / 4) return "DOWN";
        if (angle <= -Math.PI / 4 && angle > -3 * Math.PI / 4) return "UP";
        return "LEFT";
    }
}