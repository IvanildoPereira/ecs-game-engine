import { IEntity } from "@lib/engine/ecs/Entity";
import System from "../../lib/engine/ecs/System";
import { BoxColliderComponent, HitboxInfoComponent, IsAttacking, OwnerComponent, StateComponent, TransformComponent } from "../components/index";
import Vector2 from "@lib/systems/Physics/Vector2";

export default class AttackSystem extends System {
    componentsRequired = new Set<Function>([StateComponent, TransformComponent, IsAttacking]);

    constructor() {
        super();
    }

    update(): void {
        const now = performance.now() / 1000;
        this.getSystemEntities().forEach((entity) => {
            const [state] = entity.getComponents(
                StateComponent,
            )

            const elapsed = now - state.lastChangeTime;

            const ATTACK_DELAY = 0.6;
            const ATTACK_COOLDOWN = 1;

            if (
                elapsed >= ATTACK_DELAY &&
                elapsed < ATTACK_DELAY + 0.05
            ) {
                this.spawnHitbox(entity);
            }

            if (elapsed >= ATTACK_COOLDOWN) {
                this.ecs.removeComponent(entity, IsAttacking);
            }
        })
    }

    spawnHitbox(entity: IEntity) {
        const [transform, boxCollider] = entity.getComponents(TransformComponent, BoxColliderComponent)
        const hitbox = this.ecs.addEntity();
        hitbox.name = 'hitbox'

        this.ecs.addComponent(hitbox, new OwnerComponent(entity));
        this.ecs.addComponent(hitbox, new HitboxInfoComponent(100))

        const facing = transform.facing;

        const offset = new Vector2(
            facing.x * (transform.size.x / 2),
            facing.y * (transform.size.y / 2)
        )

        this.ecs.addComponent(hitbox, new TransformComponent({
            position: transform.position,
            size: transform.size
        }));

        this.ecs.addComponent(hitbox, new BoxColliderComponent({
            size: boxCollider.size,
            offset,
            isTrigger: true
        }));
    }


}