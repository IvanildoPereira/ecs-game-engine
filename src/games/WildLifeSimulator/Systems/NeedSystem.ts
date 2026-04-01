import System, { SystemContext } from "@lib/engine/ecs/System";
import { HealthComponent, HungerComponent, IsDrinking, IsDying, IsEating, ThirstComponent } from "../components";
import { IEntity } from "@lib";

interface INeedDamage {
    value: number,
    damageThreshold: number,
    damageRate: number,
    tickInterval: number,
    tickAccumulator: number
}
export default class NeedsSystem extends System {
    componentsRequired = new Set([HungerComponent, ThirstComponent]);

    update({ deltaTimeInMs }: SystemContext): void {
        this.getSystemEntities().forEach((entity) => {
            const [hunger, thirst] = entity.getComponents(HungerComponent, ThirstComponent, IsEating);
            const [isEating, isDrinking] = entity.getComponents(IsEating, IsDrinking)

            if(!isEating) hunger.value = Math.min(100, hunger.value + hunger.rate * (deltaTimeInMs / 1000));
            if(!isDrinking) thirst.value = Math.min(100, thirst.value + thirst.rate * (deltaTimeInMs / 1000))

            this.applyDamage(entity, 'starvetion', hunger, deltaTimeInMs)
            this.applyDamage(entity, 'dehydration', thirst, deltaTimeInMs)
        });
    }

    applyDamage(entity: IEntity, type: string, damageInfo: INeedDamage, deltaTimeInMs: number) {
        const health = entity.getComponent(HealthComponent);
        if (!health || health.value <=0 ) return;

        if (damageInfo.value < damageInfo.damageThreshold) return;

        damageInfo.tickAccumulator += deltaTimeInMs;
        if (damageInfo.tickAccumulator < damageInfo.tickInterval) return;

        damageInfo.tickAccumulator = 0;

        health.value -= damageInfo.damageRate * (damageInfo.value / 100);
        if(health.value <= 0){
            console.log(`Death: ${entity.name} Cause: ${type}`)
        }
    }
}