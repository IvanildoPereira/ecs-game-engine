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

            const eatAmount = Math.max((hunger.value, deltaTime * 1) / 10)
            const consumed = food.consume(eatAmount);
            console.log('before eat', hunger.value)
            hunger.value -= consumed;

            

            if (food.amountRemaining <= 0) {
                console.log('after eat', hunger.value)
                this.ecs.removeComponent(entity, IsEating);
                this.ecs.destroyEntity(isEating.target);
            }
        });
    }
}