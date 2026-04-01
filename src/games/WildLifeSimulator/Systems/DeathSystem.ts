import { eventBus } from "@lib/managers/EventBus";
import System, { SystemContext } from "../../../lib/engine/ecs/System";
import { FoodComponent, HungerComponent, IsDying, MultiSensorComponent, RigidBodyComponent, StateComponent, ThirstComponent, UtilityAIComponent } from "../components/index";
import { onAnimationEndEvent } from "@lib/systems/Animation/events";
import { FOOD_ENUM } from "../bio";

export default class DeathSystem extends System {
    componentsRequired = new Set<Function>([IsDying]);

    constructor() {
        super();
        eventBus.subscribe(onAnimationEndEvent, ({ entity, animation }) => {
            if (!animation.startsWith("DYING")) return;
            this.ecs.addComponent(entity, new FoodComponent({
                type: FOOD_ENUM.MEAT
            }))
            
        });
    }

    public update({ }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            entity.getComponent(RigidBodyComponent).maxSpeed = 0;
            this.ecs.removeComponent(entity, HungerComponent)
            this.ecs.removeComponent(entity, ThirstComponent)
            this.ecs.removeComponent(entity, UtilityAIComponent)
            this.ecs.removeComponent(entity, MultiSensorComponent)
            if(entity.hasComponent(FoodComponent)) {
                this.ecs.removeComponent(entity, IsDying)
            }
        })
    }
}