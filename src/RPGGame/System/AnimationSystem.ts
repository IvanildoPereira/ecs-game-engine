import System from "../../ecs/System";
import AnimationComponent from "../components/AnimationComponent";
import SpriteComponent from "../components/SpriteComponent";
import StateComponent from "../components/StateComponent";

export class AnimationSystem extends System {
    componentsRequired = new Set<Function>([SpriteComponent, StateComponent, AnimationComponent]);

    constructor() {
        super();
    }

    update(timestamp: number): void {
        this.getSystemEntities().forEach((entity) => {
            const sprite = entity.getComponent(SpriteComponent)
            const state = entity.getComponent(StateComponent)
            const animation = entity.getComponent(AnimationComponent)

            if (animation.current !== state.current) {
                animation.play(state.current);
            }

            sprite.currentFrame = animation.currentFrame
            animation.update(timestamp)
        })
    }
}