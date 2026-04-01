import { System, SystemContext } from "@lib";
import { BiologicalComponent, HealthComponent, IsDrinking, ThirstComponent } from "../components";

export default class DrinkingSystem extends System {
    componentsRequired = new Set<Function>([IsDrinking, ThirstComponent]);

    update({ deltaTime }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const [isDrinking, thirst] = entity.getComponents(IsDrinking, ThirstComponent);
            const [bio, health] = entity.getComponents(BiologicalComponent, HealthComponent)

            if (thirst.value <= 0) {
                this.ecs.removeComponent(entity, IsDrinking);
                return;
            }

            const consumed = isDrinking.consumeSpeed * deltaTime;
            thirst.value = Math.max(0, thirst.value - consumed);

            if (health) health.value = Math.min(bio.maxHealth, health.value + consumed * isDrinking.healthRestore);
        });
    }
}