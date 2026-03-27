import { AnimationData } from "@lib/components/AnimationComponent";
import ECS from "@lib/engine/ecs/ECS";
import { IEntity } from "@lib/engine/ecs/Entity";
import { Animations } from '../assets'
import { UtilityAIComponent } from "@lib/components";
import { PredatorBehaviors, PreyBehaviors } from "../AIBehaviors";

export enum SPECIES_ENUM {
    FOX = 'fox',
    RABBIT = 'rabbit',
    DEER = 'deer',
    BIRD = 'bird',
    BOAR = 'boar'
}

export interface IBio {
    specie: SPECIES_ENUM,
    baseSpeed: number,
    maxSpeed: number,
    visionRange: number,
    lifespan: number,
    maxHealth: number,
    maxPredictionTime?: number,
    panicIntensity?: number,
    eats: SPECIES_ENUM[],
    predators: SPECIES_ENUM[]
}

const defaultAnimalsSpriteConfig = { sheetColumns: 6, sheetRows: 9, currentFrame: 0, order: 2 }

export interface SpeciesTemplate {
    view: {
        atlas: string;
        spriteConfigs?: {
            sheetColumns: number, sheetRows: number, currentFrame: number, order: number
        },
        size: { x: number, y: number },
        boxCollider: { size: { x: number, y: number }, offset?: { x: number, y: number } }
        animations: Record<string, AnimationData>;
    };
    traits: Omit<IBio, 'specie'>;
    extraComponents?: (entity: IEntity, ecs: ECS) => void;
}

export const SPECIES_TEMPLATES: Record<SPECIES_ENUM, SpeciesTemplate> = {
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
            maxPredictionTime: 1.5,
            lifespan: 600,
            maxHealth: 60,
            eats: [SPECIES_ENUM.RABBIT, SPECIES_ENUM.BIRD],
            predators: [SPECIES_ENUM.BOAR]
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
            lifespan: 600,
            maxPredictionTime: 0.2,
            maxHealth: 80,
            eats: [SPECIES_ENUM.DEER,SPECIES_ENUM.BIRD, SPECIES_ENUM.RABBIT],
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
            maxHealth: 20,
            panicIntensity: 3,
            maxPredictionTime: 0.3,
            eats: [],
            predators: [SPECIES_ENUM.FOX, SPECIES_ENUM.BOAR]
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PreyBehaviors,
            }))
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
            panicIntensity: 2,
            maxHealth: 70,
            maxPredictionTime: 0.6,
            eats: [],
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
            lifespan: 300,
            maxPredictionTime: 1.5,
            maxHealth: 20,
            eats: [],
            predators: [SPECIES_ENUM.BOAR, SPECIES_ENUM.FOX]
        },
        extraComponents: (entity, ecs) => {
            ecs.addComponent(entity, new UtilityAIComponent({
                behaviors: PreyBehaviors,
            }))
        }
    }
};