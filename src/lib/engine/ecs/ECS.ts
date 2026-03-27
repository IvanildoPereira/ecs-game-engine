import { eventBus } from "@lib/managers/EventBus";
import Entity, { IEntity } from "./Entity"
import System, { SystemContext } from "./System"
import { onEntityDestroyedEvent } from "./events";

export default class ECS {
    // Main state
    private entities = new Set<IEntity>();
    private systems: Set<System> = new Set();

    private entitiesToBeAdded: Set<Entity> = new Set();
    private entitiesToBeKilled: Set<IEntity> = new Set();

    private entityIdCounter: number = 0;

    public addEntity(entity?: Entity): IEntity {
        const newEntity = entity ? entity : new Entity(Date.now(), 'entity')
        newEntity.setId(this.entityIdCounter++);
        this.entitiesToBeAdded.add(newEntity);
        return newEntity;
    }

    private AddEntityToSystems(entity: Entity) {
        for (const system of this.systems) {
            if (system.matches(entity)) system.addEntity(entity);
            else system.removeEntity(entity);
        }
    }

    private removeEntityFromSystems(entity: IEntity) {
        for (const system of this.systems) {
            system.removeEntity(entity);
        }
    }

    public destroyEntity(entity: IEntity) {
        entity.destroyed = true
        eventBus.emit(onEntityDestroyedEvent, new onEntityDestroyedEvent(entity))
        this.entitiesToBeKilled.add(entity)
    }

    public addComponent(entity: IEntity, component: any){
        (entity as Entity).addComponent(component);
        this.refreshEntitySystems(entity)
    }

    public removeComponent(entity: IEntity, component: any) {
        (entity as Entity).removeComponent(component);
        this.refreshEntitySystems(entity)
    }

    private refreshEntitySystems(entity: IEntity) {
        for (const system of this.systems) {
            if (system.matches(entity)) {
                system.addEntity(entity);
            } else {
                system.removeEntity(entity);
            }
        }
    }

    public addSystem(system: System): void {
        system.ecs = this
        this.systems.add(system);
    }

    public getSystem<T extends System>(systemClass: new (...args: any[]) => T): T | undefined {
        for (const system of this.systems) {
            if (system instanceof systemClass) return system as T;
        }
        return undefined;
    }

    public removeSystem(system: System): void {
        this.systems.delete(system);
    }

    public update(): void {
        for (const entity of this.entitiesToBeAdded) {
            this.entities.add(entity);
            this.AddEntityToSystems(entity);
        }

        this.entitiesToBeAdded.clear();

        for (const entity of this.entitiesToBeKilled) {
            this.removeEntityFromSystems(entity);
            this.entities.delete(entity);
        }
        this.entitiesToBeKilled.clear();
    }

    public updateSystems(context: SystemContext): void {
        for (const system of this.systems) {
            system.update(context);
        }
    }

    public getAllEntities = () => {
        return Array.from(this.entities)
    }

    public getEntitiesWithRComponents(componentsRequired: any[]) {
        return this.getAllEntities().filter((entity) => entity.hasAllComponents(componentsRequired))
    }
}