import { IEntity } from "@lib/engine/ecs/Entity";
import System, { SystemContext } from "@lib/engine/ecs/System";
import { BiologicalComponent, HitboxInfoComponent, OwnerComponent, TriggerEventComponent } from "../components";
import DamageComponent from "../components/DamageComponent";

export default class HitSystem extends System {
    componentsRequired = new Set<Function>([HitboxInfoComponent]);

    public update(args: SystemContext): void {
        this.getSystemEntities().forEach(entity => {
            const hitboxInfo = entity.getComponent(HitboxInfoComponent);
            const trigger = entity.getComponent(TriggerEventComponent);

            if (trigger) {
                for (const other of trigger.others) {
                    this.handleHit(entity, other);
                }
                trigger.clear();
            }

            hitboxInfo.lifespan -= args.deltaTimeInMs;

            if (hitboxInfo.lifespan <= 0 || hitboxInfo.hasHit) {
                this.ecs.destroyEntity(entity);
            }
        });
    }

    handleHit(hitbox: IEntity, target: IEntity) {
        if (!hitbox.getComponent(HitboxInfoComponent)) return;

        const [owner, hitboxInfo] = hitbox.getComponents(
            OwnerComponent,
            HitboxInfoComponent
        );

        if (!owner?.owner || target === owner.owner) return;

        hitboxInfo.hasHit = true;

        if (!target.getComponent(BiologicalComponent)) return;

        this.ecs.addComponent(target, new DamageComponent());
    }
}