import ECS from "@lib/engine/ecs/ECS";
import { IEntity } from "@lib/engine/ecs/Entity";
import Vector2 from "@lib/math/Vector2";
import { IBio, SPECIES_ENUM, SPECIES_TEMPLATES } from "../bio";
import { AnimationComponent, ArriveComponent, AvoidanceComponent, BiologicalComponent, BoxColliderComponent, ContextDebugComponent, EvadeComponent, FleeComponent, FollowComponent, HealthComponent, HungerComponent, MultiSensorComponent, PlantBiologicalComponent, PursueComponent, RigidBodyComponent, SeparationComponent, SpriteComponent, StateComponent, SteeringComponent, ThirstComponent, TransformComponent, WanderComponent, WaterSourceComponent } from "../components";
import { resourceManager } from "@lib/managers/ResourceManager";

export class AnimalFactory {
    constructor(private ecs: ECS) { }

    public create(specie: SPECIES_ENUM, position: Vector2): IEntity {
        const template = SPECIES_TEMPLATES[specie];
        if (!template) throw new Error(`Specie ${specie} not found!`);

        const initialDNA = {
            specie: specie,
            ...template.traits,
            baseSpeed: this.mutate(template.traits.baseSpeed, template.traits.baseSpeed),
            maxSpeed: this.mutate(template.traits.maxSpeed, template.traits.maxSpeed),
            visionRange: this.mutate(template.traits.visionRange, template.traits.visionRange),
            lifespan: this.mutate(template.traits.lifespan, template.traits.lifespan),
        };

        return this.assemble(specie, position, initialDNA);
    }

    public createBaby(parentA: IEntity, parentB: IEntity): IEntity {
        const [bioA, trasnformA] = parentA.getComponents(BiologicalComponent, TransformComponent);
        const bioB = parentB.getComponent(BiologicalComponent);
        const pos = trasnformA.position.clone();

        const mixedDNA = {
            specie: bioA.specie,
            baseSpeed: this.mutate(bioA.baseSpeed, bioB.baseSpeed),
            maxSpeed: this.mutate(bioA.maxSpeed, bioB.maxSpeed),
            visionRange: this.mutate(bioA.visionRange, bioB.visionRange),
            lifespan: this.mutate(bioA.lifespan, bioB.lifespan),
            maxHealth: bioA.maxHealth,
            eats: bioA.eats,
            predators: bioA.predators
        };

        const baby = this.assemble(bioA.specie, pos, mixedDNA);

        const babyBio = baby.getComponent(BiologicalComponent);
        babyBio.age = 0;

        return baby;
    }

    private assemble(specie: SPECIES_ENUM, position: Vector2, dna?: any,): IEntity {
        const template = SPECIES_TEMPLATES[specie];
        const entity = this.ecs.addEntity();
        entity.name = `${specie}_${entity.id}`

        const finalDna: IBio = dna || template.traits;

        // 1. Biological DNA
        this.ecs.addComponent(entity, new BiologicalComponent(finalDna));

        // 2. Physics & Transform
        this.ecs.addComponent(entity, new TransformComponent({
            size: template.view.size,
            position
        }));
        this.ecs.addComponent(entity, new BoxColliderComponent({
            ...template.view.boxCollider
        }))
        this.ecs.addComponent(entity, new RigidBodyComponent({ maxSpeed: finalDna.baseSpeed }));

        // 3. sprites
        this.ecs.addComponent(entity, new SpriteComponent({
            resource: resourceManager.getImage(template.view.atlas),
            ...template.view.spriteConfigs
        }))

        template.view.animations &&
            this.ecs.addComponent(entity, new AnimationComponent({
                animations: template.view.animations,
                initial: 'STANDING_DOWN'
            }))

        this.ecs.addComponent(entity, new StateComponent({
            initialState: 'STANDING_DOWN'
        }))

        // 4. Sensors
        const avoidanceRadius = (template.view.size.x) * .8;
        const sensors = new MultiSensorComponent([
            {
                name: 'vision',
                range: finalDna.visionRange,
                fovAngle: 360,
                requiresLineOfSight: true,
                filter: (entity: IEntity) => {
                    const [animals, plants, waterSource] = entity.getComponents(
                        BiologicalComponent, 
                        PlantBiologicalComponent, 
                        WaterSourceComponent
                    );
                    return !!animals || !!plants || !!waterSource;
                },
            },
            {
                name: 'separation',
                range: avoidanceRadius,
                requiresLineOfSight: true,
                fovAngle: 180,
                filter: (entity: IEntity) => {
                    return entity.hasComponent(BiologicalComponent);
                },
            },
            {
                name: 'avoidance',
                range: avoidanceRadius,
                requiresLineOfSight: true,
                fovAngle: 180,
                filter: (entity: IEntity) => !entity.getComponent(RigidBodyComponent) || entity.hasComponent(BiologicalComponent)
            },

        ]);
        this.ecs.addComponent(entity, sensors);

        this.ecs.addComponent(entity, new HungerComponent({ rate: finalDna.hungerRate, value: Math.random() * 40 }))
        this.ecs.addComponent(entity, new ThirstComponent({ rate: finalDna.thirstRate, value: Math.random() * 40 }))
        this.ecs.addComponent(entity, new HealthComponent(finalDna.maxHealth))

        // 5. steering
        this.ecs.addComponent(entity, new SteeringComponent())
        this.ecs.addComponent(entity, new WanderComponent({}))
        this.ecs.addComponent(entity, new FollowComponent({}))
        this.ecs.addComponent(entity, new PursueComponent({ maxPredictionTime: finalDna.maxPredictionTime }))
        this.ecs.addComponent(entity, new EvadeComponent({ maxPredictionTime: finalDna.maxPredictionTime, panicIntensity: finalDna?.panicIntensity }))
        this.ecs.addComponent(entity, new FleeComponent({}))
        this.ecs.addComponent(entity, new ArriveComponent({}))
        this.ecs.addComponent(entity, new SeparationComponent({ radius: avoidanceRadius, weight: 0.5 }))
        this.ecs.addComponent(entity, new AvoidanceComponent({ radius: avoidanceRadius, weight: 0.6 }))

        this.ecs.addComponent(entity, new ContextDebugComponent())

        if (template.extraComponents) {
            template.extraComponents(entity, this.ecs);
        }

        return entity;
    }

    private mutate(valA: number, valB: number): number {
        const avg = (valA + valB) / 2;
        const mutation = 1 + (Math.random() * 0.2 - 0.1);
        return avg * mutation;
    }
}