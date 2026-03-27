import { eventBus } from "@lib/managers/EventBus";
import System, { SystemContext } from "../../lib/engine/ecs/System";
import { FoodComponent, IsDying, RigidBodyComponent, StateComponent, UtilityAIComponent } from "../components/index";
import { onAnimationEndEvent } from "@lib/systems/Animation/events";

export default class DeathSystem extends System {
    componentsRequired = new Set<Function>([IsDying]);

    constructor() {
        super();
        eventBus.subscribe(onAnimationEndEvent, ({ entity, animation }) => {
            this.ecs.addComponent(entity, new FoodComponent())
        });
    }

    public update({ }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            entity.getComponent(RigidBodyComponent).velocity.zero()
            this.ecs.removeComponent(entity, UtilityAIComponent)
        })
    }
}