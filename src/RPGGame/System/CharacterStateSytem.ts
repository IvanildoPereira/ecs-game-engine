import System from "../../lib/engine/ecs/System";
import DamageComponent from "../components/DamageComponent";
import { AnimationComponent, IsAttacking, IsRunning, RigidBodyComponent, StateComponent, TransformComponent } from "../components/index";
export default class CharacterStateSytem extends System {
    componentsRequired = new Set<Function>([StateComponent, TransformComponent, RigidBodyComponent]);

    constructor() {
        super();
    }

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const [ state, transform, rb, animationComponent, isRunning, isAttacking, damageComponent ] = entity.getComponents(
                StateComponent,
                TransformComponent,
                RigidBodyComponent,
                AnimationComponent,
                IsRunning,
                IsAttacking,
                DamageComponent
            )

            const dir = this.getDirectionSuffix(transform.facing);

            

            let action = "STANDING";
            let interruptible = true;

            if (rb.velocity.length() > 0.1) {
                action = isRunning ? "RUNNING" : "WALKING" ;
            }

            if(isAttacking){
                console.log('attacking')
                let hasAnimation = animationComponent.animations[`ATTACKING_${dir}`]
                action = hasAnimation ? `ATTACKING` : 'RUNNING'
            }

            if(damageComponent) action = `DAMAGING`
            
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