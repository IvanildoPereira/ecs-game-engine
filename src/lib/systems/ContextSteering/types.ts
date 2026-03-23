import Component from "@lib/engine/ecs/Component";
import ECS from "@lib/engine/ecs/ECS";
import { ComponentClass, IEntity } from "@lib/engine/ecs/Entity";
import { ContextMap } from "./ContextMap";

export interface HandlerArgs {
    entity: IEntity;
    contextMap: ContextMap;
    ecs: ECS,
}


export interface BehaviorConfig {
    handler: (args: HandlerArgs) => void;
    autoResetWeight: boolean;
}

export interface SteeringBehavior<T extends Component = Component> {
    componentType: ComponentClass<T>;
    compute(args: HandlerArgs): void;
}

export interface IEntitySearcher {
    find(entity: IEntity, ecs: ECS): IEntity[];
}