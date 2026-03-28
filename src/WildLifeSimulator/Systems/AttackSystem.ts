import { IEntity } from "@lib/engine/ecs/Entity";
import System, { SystemContext } from "../../lib/engine/ecs/System";
import { BoxColliderComponent, HitboxInfoComponent, IsAttacking, OwnerComponent, StateComponent, TransformComponent } from "../components/index";
import Vector2 from "@lib/systems/Physics/Vector2";
import { eventBus } from "@lib/managers/EventBus";
import { onAnimationEndEvent, onAnimationFrameEvent } from "@lib/systems/Animation/events";

export default class AttackSystem extends System {
    componentsRequired = new Set<Function>([StateComponent, TransformComponent, IsAttacking]);

    constructor() {
        super();

        eventBus.subscribe(onAnimationFrameEvent, ({ entity, animation, event }) => {
            if (event === 'attack:spawn_hitbox') {
                this.spawnHitbox(entity)
            };
        });

        eventBus.subscribe(onAnimationEndEvent, ({ entity, animation }) => {
            if (animation.startsWith("ATTACKING")) {
                this.ecs.removeComponent(entity, IsAttacking);
            }
        });
    }

    public update({}: SystemContext): void {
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