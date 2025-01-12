import ECS from "./ECS";
import Entity from "./Entity";

export default abstract class System {

    public abstract componentsRequired: Set<Function>

    public abstract update(entities: Set<Entity>): void

    public ecs: ECS | null = null;
}