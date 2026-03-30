import System, { SystemContext } from "@lib/engine/ecs/System";
import { FoodComponent, HungerComponent, IsEating } from "../components";

export default class EatingSystem extends System {
    componentsRequired = new Set<Function>([IsEating, HungerComponent]);

    update({ deltaTime }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const [isEating, hunger] = entity.getComponents(IsEating, HungerComponent);

            if (hunger.value <= 0) {
                this.ecs.removeComponent(entity, IsEating);
                return;
            }

            const food = isEating.target.getComponent(FoodComponent);
            if (!food) return;

            const consumed = food.consume(deltaTime);
            hunger.value = Math.max(0, hunger.value - consumed);

            if (food.amountRemaining <= 0) {
                this.ecs.removeComponent(entity, IsEating);
                this.ecs.destroyEntity(isEating.target);
            }
        });
    }
}