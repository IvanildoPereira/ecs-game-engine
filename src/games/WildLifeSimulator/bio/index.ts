import { AnimationData } from "@lib/components/AnimationComponent";
import ECS from "@lib/engine/ecs/ECS";
import { IEntity } from "@lib/engine/ecs/Entity";
import { Animations } from '../assets'
import { UtilityAIComponent } from "@lib/components";
import { PredatorBehaviors, PreyBehaviors } from "../AIBehaviors";

export enum FOOD_ENUM {
    MEAT = "meat",
    PLANT = "plant"
}

export enum SPECIES_ENUM {
    FOX = 'fox',
    RABBIT = 'rabbit',
    DEER = 'deer',
    BIRD = 'bird',
    BOAR = 'boar'
}

export enum PLANT_SPECIES_ENUM {
    GRASS = 'grass',
}

export interface IBio {
    specie: SPECIES_ENUM,
    baseSpeed: number,
    maxSpeed: number,
    visionRange: number,
    lifespan: number,
    thirstRate?: number,
    hungerRate?: number,
    maxHealth: number,
    maxPredictionTime?: number,
    panicIntensity?: number,
    preys: SPECIES_ENUM[],
    eats: FOOD_ENUM[],
    predators: SPECIES_ENUM[]
}

export interface IPlantBio {
    specie: PLANT_SPECIES_ENUM,
    nutritionValue: number,
    spreadRate: number,
    maxSpread: number,
}

const defaultAnimalsSpriteConfig = { sheetColumns: 6, sheetRows: 9, currentFrame: 0, order: 2 }

const defaultPlantSpriteConfig = (frame: number) => ({ sheetColumns: 27, sheetRows: 65, currentFrame: frame, order: 2 })

export interface SpeciesTemplate<T> {
    view: {
        atlas: string;
        spriteConfigs?: {
            sheetColumns: number, sheetRows: number, currentFrame: number, order: number
        },
        size: { x: number, y: number },
        boxCollider: { size: { x: number, y: number }, offset?: { x: number, y: number }, isTrigger?: boolean }
        animations?: Record<string, AnimationData>;
    };
    traits: Omit<T, 'specie'>;
    extraComponents?: (entity: IEntity, ecs: ECS) => void;
}

export const SPECIES_TEMPLATES: Record<SPECIES_ENUM, SpeciesTemplate<IBio>> = {
    [SPECIES_ENUM.FOX]: {
        view: {
            atlas: 'fox_sprite',
            spriteConfigs: defaultAnimalsSpriteConfig,
            size: { x: 32, y: 32 },
            boxCollider: {
                size: { x: 20, y: 20 },
                offset: { x: 5, y: 10 }
            },
            animations: Animations.FOX_ANIMATIONS
        },
        traits: {
            baseSpeed: 40,
            maxSpeed: 80,
            visionRange: 100,
            hungerRate: 0.5,
            maxPredictionTime: 1.5,
            lifespan: 600,
            maxHealth: 60,
            preys: [SPECIES_ENUM.RABBIT, SPECIES_ENUM.BIRD],
            predators: [SPECIES_ENUM.BOAR],
            eats: [FOOD_ENUM.MEAT]
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PredatorBehaviors,
            }))
        }
    },
    [SPECIES_ENUM.BOAR]: {
        view: {
            atlas: 'boar_sprite',
            spriteConfigs: defaultAnimalsSpriteConfig,
            size: { x: 32, y: 32 },
            boxCollider: {
                size: { x: 20, y: 20 },
                offset: { x: 5, y: 10 }
            },
            animations: Animations.BOAR_ANIMATIONS
        },
        traits: {
            baseSpeed: 40,
            maxSpeed: 60,
            visionRange: 300,
            hungerRate: 0.5,
            lifespan: 600,
            maxPredictionTime: 0.2,
            maxHealth: 80,
            preys: [SPECIES_ENUM.DEER, SPECIES_ENUM.BIRD, SPECIES_ENUM.RABBIT],
            eats: [FOOD_ENUM.MEAT],
            predators: []
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PredatorBehaviors,
            }, true))
        }
    },
    [SPECIES_ENUM.RABBIT]: {
        view: {
            atlas: 'bunny_sprite',
            size: { x: 32, y: 32 },
            boxCollider: {
                size: { x: 20, y: 20 },
                offset: { x: 5, y: 10 }
            },
            animations: Animations.RABBIT_ANIMATIONS,
            spriteConfigs: defaultAnimalsSpriteConfig,
        },
        traits: {
            baseSpeed: 30,
            maxSpeed: 90,
            visionRange: 80,
            lifespan: 300,
            hungerRate: 2,
            maxHealth: 20,
            panicIntensity: 3,
            maxPredictionTime: 0.3,
            preys: [],
            eats: [FOOD_ENUM.PLANT],
            predators: [SPECIES_ENUM.FOX, SPECIES_ENUM.BOAR]
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PreyBehaviors,
            }, true))
        }
    },
    [SPECIES_ENUM.DEER]: {
        view: {
            atlas: 'deer_sprite',
            size: { x: 32, y: 32 },
            boxCollider: {
                size: { x: 20, y: 20 },
                offset: { x: 5, y: 10 }
            },
            animations: Animations.DEER_ANIMATIONS,
            spriteConfigs: defaultAnimalsSpriteConfig,
        },
        traits: {
            baseSpeed: 30,
            maxSpeed: 100,
            visionRange: 100,
            lifespan: 300,
            hungerRate: 1,
            panicIntensity: 2,
            maxHealth: 70,
            maxPredictionTime: 0.6,
            preys: [],
            eats: [FOOD_ENUM.PLANT],
            predators: [SPECIES_ENUM.BOAR]
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PreyBehaviors,
            }))
        }
    },
    [SPECIES_ENUM.BIRD]: {
        view: {
            atlas: 'bird_sprite',
            size: { x: 32, y: 32 },
            boxCollider: {
                size: { x: 20, y: 20 },
                offset: { x: 5, y: 10 }
            },
            animations: Animations.BIRD_ANIMATIONS,
            spriteConfigs: defaultAnimalsSpriteConfig,
        },
        traits: {
            baseSpeed: 30,
            maxSpeed: 150,
            visionRange: 100,
            hungerRate: 1,
            lifespan: 300,
            maxPredictionTime: 1.5,
            maxHealth: 20,
            preys: [],
            eats: [FOOD_ENUM.PLANT],
            predators: [SPECIES_ENUM.BOAR, SPECIES_ENUM.FOX]
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PreyBehaviors,
            }))
        }
    }
};

export const PLANTS_SPECIES_TEMPLATES: Record<PLANT_SPECIES_ENUM, SpeciesTemplate<IPlantBio>> = {
    [PLANT_SPECIES_ENUM.GRASS]: {
        view: {
            atlas: 'map_sprite',
            size: { x: 32, y: 32 },
            boxCollider: {
                size: { x: 20, y: 20 },
                offset: { x: 5, y: 10 },
                isTrigger: true
            },
            spriteConfigs: defaultPlantSpriteConfig(757),
        },
        traits: {
            nutritionValue: 10,
            spreadRate: 0.1,
            maxSpread: 3  
        },
    }
}