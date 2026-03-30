import Component from "@lib/engine/ecs/Component";
import { IEntity } from "@lib/engine/ecs/Entity";

export default class OwnerComponent implements Component {
    constructor(public owner: IEntity) {}
}