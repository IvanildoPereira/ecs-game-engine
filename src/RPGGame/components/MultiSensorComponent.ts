import Component from "../../lib/ecs/Component";
import { IEntity } from "../../lib/ecs/Entity";

export interface SensorConfig {
    name: string;
    range: number;
    fovAngle: number;
    requiresLineOfSight: boolean;
    filter?: (entity: IEntity) => boolean;
    detectedEntities: { entity: IEntity, distance: number }[];
}

interface sensorInfo extends Omit<SensorConfig, 'name'> { }

export default class MultiSensorComponent implements Component {
    public sensors: Map<string, sensorInfo> = new Map();

    constructor(initialSensors?: SensorConfig[]) {
        initialSensors?.forEach((sensor) => {
            this.sensors.set(sensor.name, {
                range: sensor.range ?? 100,
                fovAngle: sensor.fovAngle ?? 120,
                requiresLineOfSight: sensor.requiresLineOfSight ?? false,
                filter: sensor.filter,
                detectedEntities: []
            });
        })
    }
}