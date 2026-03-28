import Vector2 from "@lib/systems/Physics/Vector2";
import { FOOD_ENUM, PLANT_SPECIES_ENUM, PLANTS_SPECIES_TEMPLATES } from "../bio";
import { IEntity } from "@lib/engine/ecs/Entity";
import ECS from "@lib/engine/ecs/ECS";
import { BoxColliderComponent, RigidBodyComponent, SpriteComponent, TransformComponent } from "@lib/components";
import { resourceManager } from "@lib/managers/ResourceManager";
import { FoodComponent } from "../components";
import PlantBioComponent from "../components/PlantBiologicalComponent";

export class PlantFactory {
    constructor(private ecs: ECS) { }

    public create(specie: PLANT_SPECIES_ENUM, position: Vector2): IEntity {
        const template = PLANTS_SPECIES_TEMPLATES[specie];

        const entity = this.ecs.addEntity();
        entity.name = `${specie}_${entity.id}`

        this.ecs.addComponent(entity, new PlantBioComponent({
            specie,
            ...template.traits
        }));
        
        this.ecs.addComponent(entity, new FoodComponent({
            type: FOOD_ENUM.PLANT,
            amountRemaining: template.traits.nutritionValue
        }))

        this.ecs.addComponent(entity, new TransformComponent({
            size: template.view.size,
            position
        }));

        this.ecs.addComponent(entity, new BoxColliderComponent({
            ...template.view.boxCollider
        }))

        this.ecs.addComponent(entity, new RigidBodyComponent({
        }))

        this.ecs.addComponent(entity, new SpriteComponent({
            resource: resourceManager.getImage(template.view.atlas),
            ...template.view.spriteConfigs
        }))

        return entity;
    }
}