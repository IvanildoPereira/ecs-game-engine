import System, { SystemContext } from "../../lib/ecs/System";
import { AnimationComponent, SpriteComponent, StateComponent } from "../components/index";
export class AnimationSystem extends System {
    componentsRequired = new Set<Function>([SpriteComponent, StateComponent, AnimationComponent]);

    constructor() {
        super();
    }

    update({deltaTimeInMs}: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const sprite = entity.getComponent(SpriteComponent)
            const state = entity.getComponent(StateComponent)
            const animation = entity.getComponent(AnimationComponent)

            if (animation.current !== state.current) {
                animation.play(state.current);
            }

            sprite.currentFrame = animation.currentFrame
            animation.update(deltaTimeInMs)
        })
    }
}