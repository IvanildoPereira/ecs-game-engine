import { eventBus } from "@lib/managers/EventBus";
import System, { SystemContext } from "../../lib/engine/ecs/System";
import { IsDying, RigidBodyComponent, StateComponent, UtilityAIComponent } from "../components/index";
import { onAnimationEndEvent } from "@lib/systems/Animation/events";

export default class DeathSystem extends System {
    componentsRequired = new Set<Function>([IsDying]);

    constructor() {
        super();
        eventBus.subscribe(onAnimationEndEvent, ({ entity, animation }) => {
            if (animation.startsWith("DYING")) {
                setTimeout(() => this.ecs.destroyEntity(entity), 2000);
            }
        });
    }

    public update({ }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            this.ecs.removeComponent(entity, RigidBodyComponent)
            this.ecs.removeComponent(entity, UtilityAIComponent)
        })
    }
}