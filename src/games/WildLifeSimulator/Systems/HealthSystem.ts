import System from "@lib/engine/ecs/System";
import { HealthComponent, IsDying } from "../components";

export default class HealthSystem extends System {
    componentsRequired = new Set<Function>([HealthComponent]);

    update(): void {
        this.getSystemEntities().forEach((entity) => {
            const health = entity.getComponent(HealthComponent);
            if (health.value <= 0 && !entity.getComponent(IsDying)) {
                this.ecs.addComponent(entity, new IsDying());
            }
        });
    }
}