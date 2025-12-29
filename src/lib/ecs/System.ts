import ECS from "./ECS";
import { IEntity } from "./Entity";

export interface SystemContext{
    deltaTime: number,
    deltaTimeInMs: number,
}

export default abstract class System {
    public ecs!: ECS
    private entities: Set<IEntity> = new Set();
    protected abstract componentsRequired: Set<Function>
    public abstract update(args: SystemContext): void;

    matches(entity: IEntity): boolean {
        return entity.hasAllComponents(Array.from(this.componentsRequired));
    }

    addEntity(entity: IEntity) {
        if (this.matches(entity)) this.entities.add(entity);
    }

    removeEntity(entity: IEntity) {
        this.entities.delete(entity);
    }

    getSystemEntities(): Set<IEntity> {
        return this.entities;
    }
}