import { IEntity } from "@lib/engine/ecs/Entity";
import System, { SystemContext } from "@lib/engine/ecs/System";
import { eventBus } from "@lib/managers/EventBus";
import { BiologicalComponent, HitboxInfoComponent, OwnerComponent } from "../components";
import { onCollisionTrigerEvent } from "@lib/systems/CollisionSystem";
import DamageComponent from "../components/DamageComponent";

export default class HitSystem extends System {
    componentsRequired = new Set<Function>([HitboxInfoComponent]);

    constructor() {
        super();

        eventBus.subscribe(onCollisionTrigerEvent, ({ entityA, entityB }) => {
            this.handleHit(entityA, entityB);
        });
    }

    public update(args: SystemContext): void {
        this.getSystemEntities().forEach(entity => {
            const hitboxInfo = entity.getComponent(HitboxInfoComponent);

            hitboxInfo.lifespan -= args.deltaTimeInMs;

            if (hitboxInfo.lifespan <= 0 || hitboxInfo.hasHit) {
                this.ecs.destroyEntity(entity);
            }
        });
    }

    handleHit(a: IEntity, b: IEntity) {
        const hitbox = a.name === "hitbox" ? a : b.name === "hitbox" ? b : null;
        const target = hitbox === a ? b : a;
        if (!hitbox) return;

        const [owner, hitboxInfo] = hitbox.getComponents(OwnerComponent, HitboxInfoComponent)

        if (!owner?.owner || target === owner.owner) return;

        hitboxInfo.hasHit = true

        if (!target.getComponent(BiologicalComponent)) return;

        this.ecs.addComponent(target, new DamageComponent())
    }
}