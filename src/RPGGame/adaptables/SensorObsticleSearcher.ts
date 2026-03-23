import { MultiSensorComponent } from "@lib/components";
import ECS from "@lib/engine/ecs/ECS";
import { IEntity } from "@lib/engine/ecs/Entity";
import { IEntitySearcher } from "@lib/systems/ContextSteering/types";

export class SensorSearcher implements IEntitySearcher{
    constructor(public sensorName: string){}

    find(entity: IEntity, ecs: ECS): IEntity[] {
     const sensor = entity?.getComponent(MultiSensorComponent)?.getSensor(this.sensorName)
     if(!sensor) return []
     return sensor.detectedEntities.map((ent) => ent.entity) 
    }
}