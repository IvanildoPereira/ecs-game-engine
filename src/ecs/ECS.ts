import Entity from "./Entity"
import System from "./System"

export default class ECS{
    // Main state
    private entities = new Set<Entity>();
    private systems = new Map<System, Set<Entity>>();

    public addEntity(entity: Entity){
        this.entities.add(entity);
    }

    public removeEntity(entity: Entity){
        this.entities.delete(entity);
    }

    public addSystem(system: System): void {
        // Checking invariant: systems should not have an empty
        // Components list, or they'll run on every entity. Simply remove
        // or special case this check if you do want a System that runs
        // on everything.
        if (system.componentsRequired.size == 0) {
            console.warn("System not added: empty Components list.");
            console.warn(system);
            return;
        }

        // Give system a reference to the ECS so it can actually do
        // anything.
        system.ecs = this;

        // Save system and set who it should track immediately.
        this.systems.set(system, new Set());
        for (let entity of this.entities.keys()) {
            this.checkES(entity, system);
        }
    }

    public removeSystem(system: System): void {
        this.systems.delete(system);
    }

    public update(): void {
        // Update all systems. (Later, we'll add a way to specify the
        // update order.)
        for (let [system, entities] of this.systems.entries()) {
            system.update(entities)
        }
    }

    private checkES(entity: Entity, system: System): void {
        let have = entity;
        let need = system.componentsRequired;
        if (have.hasAll(need)) {
            // should be in system
            this.systems.get(system)?.add(entity); // no-op if in
            console.log(this.systems)
        } else {
            // should not be in system
            this.systems.get(system)?.delete(entity); // no-op if out
        }
    }
}