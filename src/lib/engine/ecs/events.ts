import { IEntity } from "./Entity";

export class onEntityDestroyedEvent {
   constructor(public entity: IEntity) {}
}