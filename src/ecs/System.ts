import Entity from "./Entity";

export default abstract class System {
    private entities: Set<Entity> = new Set();
    protected abstract componentsRequired: Set<Function>
    public abstract update(...args: any[]): void;

    matches(entity: Entity): boolean {
        return entity.hasAllComponents(Array.from(this.componentsRequired));
    }

    addEntity(entity: Entity) {
        if (this.matches(entity)) this.entities.add(entity);
    }

    removeEntity(entity: Entity) {
        this.entities.delete(entity);
    }

    getSystemEntities(): Set<Entity> {
        return this.entities;
    }
}