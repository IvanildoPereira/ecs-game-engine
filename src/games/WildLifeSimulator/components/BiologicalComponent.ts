import Component from "@lib/engine/ecs/Component";
import { FOOD_ENUM, IBio, SPECIES_ENUM } from "../bio";

export default class BiologicalComponent implements IBio, Component {
    public specie: SPECIES_ENUM;

    public baseSpeed: number;  
    public maxSpeed: number;       
    public visionRange: number;    
    
    public lifespan: number;
    public age: number = 0;
    public hungerRate?: number | undefined;
    public health: number;
    public maxHealth: number;
    public panicIntensity?: number;
    public maxPredictionTime: number;
    public predators: SPECIES_ENUM[];
    public preys: SPECIES_ENUM[];
    public eats: FOOD_ENUM[];
    public thirstRate?: number | undefined;

    constructor(config: IBio) {
        this.specie = config.specie;
        this.baseSpeed = config.baseSpeed;
        this.maxSpeed = config.maxSpeed;
        this.visionRange = config.visionRange;
        this.lifespan = config.lifespan;
        this.maxHealth = config.maxHealth;
        this.maxPredictionTime = config.maxPredictionTime ?? 1
        this.panicIntensity = config.panicIntensity
        this.health = config.maxHealth;
        this.eats = config.eats,
        this.predators = config.predators
        this.hungerRate = config.hungerRate ?? 0.5
        this.preys = config.preys
        this.thirstRate = config.thirstRate ?? 0.5
    }   
}