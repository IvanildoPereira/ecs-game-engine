import Entity from "./Entity"
import System from "./System"

export default class ECS {
    // Main state
    private entities = new Set<Entity>();
    private systems: Set<System> = new Set();

    private entitiesToBeAdded: Set<Entity> = new Set();
    private entitiesToBeKilled: Set<Entity> = new Set();

    private entityIdCounter: number = 0;

    public addEntity(entity?: Entity) {
        const newEntity = entity ? entity : new Entity(Date.now(), 'entity')
        newEntity.setId(this.entityIdCounter++);
        this.entities.add(newEntity);
        this.entitiesToBeAdded.add(newEntity);
        return newEntity;
    }

    public AddEntityToSystems(entity: Entity) {
        for (const system of this.systems) {
            if (system.matches(entity)) system.addEntity(entity);
            else system.removeEntity(entity);
        }
    }
    

    public removeEntityFromSystems(entity: Entity) {
        for (const system of this.systems) {
            system.removeEntity(entity);
        }
    }

    public removeEntity(entity: Entity) {
        this.entities.delete(entity);
    }

    public addSystem(system: System): void {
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

    public getAllEntities = () =>{
        return Array.from(this.entities)
    }

    public getEntitiesWithRComponents(componentsRequired: any[]) {
        return this.getAllEntities().filter((entity) => entity.hasAllComponents(componentsRequired))
    }
}