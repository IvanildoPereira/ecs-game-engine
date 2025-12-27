import Component from "../../lib/ecs/Component";
import Entity from "../../lib/ecs/Entity";

export interface SensorConfig {
    name: string;
    range: number;
    requiresLineOfSight: boolean;
    filter?: (e: Entity) => boolean;
    detectedEntities: { entity: Entity; distance: number }[];
}

export default class MultiSensorComponent implements Component {
    public sensors: Map<string, SensorConfig> = new Map();

    constructor(configs: SensorConfig[]) {
        for (const config of configs) {
            this.sensors.set(config.name, config);
        }
    }
}