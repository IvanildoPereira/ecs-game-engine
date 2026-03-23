import System, { SystemContext } from "@lib/engine/ecs/System";
import DamageComponent from "../components/DamageComponent";
import { HealthComponent } from "../components";

export default class DamageSystem extends System {
    componentsRequired = new Set<Function>([
        DamageComponent,
    ]);

    update(args: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const [damage, health] = entity.getComponents(DamageComponent, HealthComponent);

            if (damage.delay > 0) {
                damage.delay -= args.deltaTimeInMs;
                return;
            }

            health.value -= damage.value;

            this.ecs.removeComponent(entity, DamageComponent);

            if (health.value <= 0) {
                this.ecs.destroyEntity(entity);
            }           
        });
    }
}