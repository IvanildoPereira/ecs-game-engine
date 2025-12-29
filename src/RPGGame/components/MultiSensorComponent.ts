import Component from "../../lib/ecs/Component";
import { IEntity } from "../../lib/ecs/Entity";

export interface SensorConfig {
    name: string;
    range: number;
    requiresLineOfSight: boolean;
    filter?: (e: IEntity) => boolean;
    detectedEntities: { entity: IEntity; distance: number }[];
}

export default class MultiSensorComponent implements Component {
    public sensors: Map<string, SensorConfig> = new Map();

    constructor(configs: SensorConfig[]) {
        for (const config of configs) {
            this.sensors.set(config.name, config);
        }
    }
}