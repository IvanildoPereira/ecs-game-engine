import System from "../../lib/ecs/System";
import SpatialGrid from "../../lib/SpartialGrid";
import BoxColliderComponent from "../components/BoxColliderComponent";
import TransformComponent from "../components/TransformComponent";

export default class SpatialGridSystem extends System {
    componentsRequired = new Set<Function>([TransformComponent, BoxColliderComponent]);
    private spatialGrid: SpatialGrid;

    constructor(spatialGrid: SpatialGrid) {
        super();
        this.spatialGrid = spatialGrid;
    }

    init(): void {
        const entities = this.getSystemEntities();
        for (const entity of entities) {
            this.spatialGrid.add(entity);
        }
    }

    update(): void {
        const entities = this.getSystemEntities()
        for (const entity of entities) {
            this.spatialGrid.update(entity);
        }
    }
}