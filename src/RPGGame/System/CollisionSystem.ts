import Entity from "../../lib/ecs/Entity";
import System from "../../lib/ecs/System";
import { BoxColliderComponent, TransformComponent, RigidBodyComponent, IsCollider } from "../components/index";
export default class CollisionSystem extends System {
    componentsRequired = new Set<Function>([BoxColliderComponent, TransformComponent]);

    update(): void {
        const entities = Array.from(this.getSystemEntities());
        entities.forEach((entityA, index) => {
            const { transform: transformA, collider: colliderA, rigidbody: rigidA } = this.getComponents(entityA);
            const aabbA = colliderA.getAABB(transformA.position);

            for (let j = index + 1; j < entities.length; j++) {
                const entityB = entities[j];
                const { transform: transformB, collider: colliderB, rigidbody: rigidB  } = this.getComponents(entityB);
                const aabbB = colliderB.getAABB(transformB.position);

                if (this.isOverlapping(aabbA, aabbB)) {
                    if (colliderA.isTrigger || colliderB.isTrigger) {
                        console.log(`Trigger between ${entityA.id} and ${entityB.id}`);
                    } else {
                        this.resolveCollision(entityA, entityB);
                    }
                }
            }
        })
    }

    private isOverlapping(a: { minX: number; minY: number; maxX: number; maxY: number },
        b: { minX: number; minY: number; maxX: number; maxY: number }) {
        return (
            a.minX < b.maxX &&
            a.maxX > b.minX &&
            a.minY < b.maxY &&
            a.maxY > b.minY
        );
    }

    private resolveCollision(entityA: Entity, entityB: Entity) {
        const { transform: transformA, collider: colliderA, rigidbody: rigidA } = this.getComponents(entityA);
        const { transform: transformB, collider: colliderB, rigidbody: rigidB } = this.getComponents(entityB);

        const isAStatic = !rigidA || rigidA.isStatic;
        const isBStatic = !rigidB || rigidB.isStatic;

        // If both are static, nothing to do
        if (isAStatic && isBStatic) return;

        // Compute AABB
        const aabbA = colliderA.getAABB(transformA.position);
        const aabbB = colliderB.getAABB(transformB.position);

        // Calculate overlap
        const overlapX = Math.min(aabbA.maxX - aabbB.minX, aabbB.maxX - aabbA.minX);
        const overlapY = Math.min(aabbA.maxY - aabbB.minY, aabbB.maxY - aabbA.minY);

        // Resolve on the axis with least penetration
        if (overlapX < overlapY) {
            // Move along X
            const direction = aabbA.minX < aabbB.minX ? -1 : 1;
            if (!isAStatic) transformA.position.x += overlapX * direction;
            if (!isBStatic) transformB.position.x -= overlapX * direction;
        } else {
            // Move along Y
            const direction = aabbA.minY < aabbB.minY ? -1 : 1;
            if (!isAStatic) transformA.position.y += overlapY * direction;
            if (!isBStatic) transformB.position.y -= overlapY * direction;
        }
    }

    private getComponents(entity: Entity) {
        return {
            transform: entity.getComponent(TransformComponent)!,
            collider: entity.getComponent(BoxColliderComponent)!,
            rigidbody: entity.getComponent(RigidBodyComponent) ?? null,
        };
    }
}
