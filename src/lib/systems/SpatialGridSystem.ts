import System from "@lib/engine/ecs/System";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import BoxColliderComponent from "@lib/components/BoxColliderComponent";
import TransformComponent from "@lib/components/TransformComponent";
import { eventBus } from "@lib/managers/EventBus";
import { onEntityDestroyedEvent } from "@lib/engine/ecs/events";
import { IEntity } from "@lib/engine/ecs/Entity";
import { RigidBodyComponent } from "@lib/components";

export default class SpatialGridSystem extends System {
    componentsRequired = new Set<Function>([TransformComponent, RigidBodyComponent, BoxColliderComponent]);
    private spatialGrid: SpatialGrid;
    private pendingRemoval = new Set<IEntity>();
    constructor(spatialGrid: SpatialGrid) {
        super();
        this.spatialGrid = spatialGrid;
        this.init()
    }

    init(): void {
        eventBus.subscribe(onEntityDestroyedEvent, (event) => {
            this.pendingRemoval.add(event.entity);
        });
    }

    update(): void {
        for (const entity of this.pendingRemoval) {
            this.spatialGrid.remove(entity);
        }

        const entities = this.getSystemEntities();
        for (const entity of entities) {
            if (this.pendingRemoval.has(entity)) continue;
            this.spatialGrid.update(entity);
        }

        this.pendingRemoval.clear();
    }
}