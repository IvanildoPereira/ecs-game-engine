import { AnimationComponent, SpriteComponent, StateComponent } from "@lib/components";
import System, { SystemContext } from "../../engine/ecs/System";
import { eventBus } from "@lib/managers/EventBus";
import { onAnimationEndEvent, onAnimationFrameEvent } from "./events";

export default class AnimationSystem extends System {
    componentsRequired = new Set<Function>([SpriteComponent, StateComponent, AnimationComponent]);

    constructor() {
        super();
    }

    update({ deltaTimeInMs }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const sprite = entity.getComponent(SpriteComponent)
            const state = entity.getComponent(StateComponent)
            const animation = entity.getComponent(AnimationComponent)

            if (animation.current !== state.current) {
                animation.play(state.current);
            }

            sprite.currentFrame = animation.currentFrame
            animation.update(deltaTimeInMs)

            const currentAnim = animation.animations[animation.current];
            currentAnim?.onFrameEvent?.[animation.currentFrame]?.forEach(event =>
                eventBus.emit(onAnimationFrameEvent, new onAnimationFrameEvent(entity, animation.current, event))
            );

            if (!state.canInterrupt && animation.isFinished) {
                state.canInterrupt = true;
                eventBus.emit(onAnimationEndEvent, new onAnimationEndEvent(entity, state.current));
            }
        })
    }
}