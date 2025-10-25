import Component from "../../lib/ecs/Component";
import Entity from "../../lib/ecs/Entity";

interface SensorComponentConfig{
    detectionRange: number;
    filter?: (entity: Entity) => boolean;
    requiresLineOfSight: boolean
}

export default class SensorComponent implements Component {
    detectionRange: number;
    filter?: (entity: Entity) => boolean;
    detectedEntities: { entity: Entity; distance: number }[] = [];
    requiresLineOfSight: boolean; // New option
    
    constructor(
        configs: SensorComponentConfig
    ) {
        this.detectionRange = configs.detectionRange ?? 50;
        this.filter = configs.filter;
        this.requiresLineOfSight = configs.requiresLineOfSight ?? false;
    }
}