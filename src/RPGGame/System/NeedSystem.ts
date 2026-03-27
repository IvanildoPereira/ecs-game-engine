import System, { SystemContext } from "@lib/engine/ecs/System";
import { HealthComponent, HungerComponent, IsDying, IsEating } from "../components";

export default class NeedsSystem extends System {
    componentsRequired = new Set([HungerComponent]);

    update({ deltaTimeInMs }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const [hunger, isEating] = entity.getComponents(HungerComponent, IsEating);
            
            if(!isEating) hunger.value = Math.min(100, hunger.value + hunger.rate * (deltaTimeInMs / 1000));

            const health = entity.getComponent(HealthComponent);
            if(!health) return;

            if (hunger.value < hunger.damageThreshold) return;

            hunger.tickAccumulator += deltaTimeInMs;
            if (hunger.tickAccumulator < hunger.tickInterval) return;

            hunger.tickAccumulator = 0;
            
            health.value -= hunger.damageRate * (hunger.value / 100); 
        });
    }
}