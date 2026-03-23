import Component from "../engine/ecs/Component";
import { IEntity } from "../engine/ecs/Entity";

export interface SensorConfig {
    name: string;
    range: number;
    fovAngle: number;
    fovLimit?: number,
    requiresLineOfSight: boolean;
    filter?: (entity: IEntity) => boolean;
    detectedEntities: { entity: IEntity, distance: number }[];
}

interface sensorInfo extends Omit<SensorConfig, 'name'> { }

export default class MultiSensorComponent implements Component {
    public sensors: Map<string, sensorInfo> = new Map();

    constructor(initialSensors?: Omit<SensorConfig, 'detectedEntities'>[]) {
        const defaultFovAngle = 120
        initialSensors?.forEach((sensor) => {
            this.sensors.set(sensor.name, {
                range: sensor.range ?? 100,
                fovAngle: sensor.fovAngle ?? defaultFovAngle,
                requiresLineOfSight: sensor.requiresLineOfSight ?? false,
                fovLimit: this.calcFovLimit(sensor.fovAngle ?? defaultFovAngle),
                filter: sensor.filter,
                detectedEntities: []
            });
        })
    }

    getSensor(name: string){
        return this.sensors.get(name)
    }

    calcFovLimit(fovAngle: number){
       return Math.cos((fovAngle * 0.5) * Math.PI / 180);
    }
}