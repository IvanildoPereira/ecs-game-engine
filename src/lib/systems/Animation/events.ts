import { IEntity } from "@lib/engine/ecs/Entity";

export class onAnimationEndEvent {
   constructor(public entity: IEntity, public animation: string) {}
}

export class onAnimationFrameEvent {
   constructor(public entity: IEntity, public animation: string, public event: string) {}
}

