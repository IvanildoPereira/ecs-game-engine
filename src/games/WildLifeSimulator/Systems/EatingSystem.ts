import System, { SystemContext } from "@lib/engine/ecs/System";
import { BiologicalComponent, FoodComponent, HealthComponent, HungerComponent, IsEating } from "../components";

export default class EatingSystem extends System {
    componentsRequired = new Set<Function>([IsEating, HungerComponent]);

    update({ deltaTime }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const [isEating, hunger] = entity.getComponents(IsEating, HungerComponent);
            const [bio, health] = entity.getComponents(BiologicalComponent, HealthComponent)

            if (hunger.value <= 0) {
                this.ecs.removeComponent(entity, IsEating);
                return;
            }

            const food = isEating.target.getComponent(FoodComponent);
            if (!food) return;

            const consumed = food.consume(deltaTime);
            hunger.value = Math.max(0, hunger.value - consumed);

            if (health) health.value = Math.min(bio.maxHealth, health.value + consumed * isEating.healthRestore);

            if (food.amountRemaining <= 0) {
                this.ecs.removeComponent(entity, IsEating);
                this.ecs.destroyEntity(isEating.target);
            }
        });
    }
}