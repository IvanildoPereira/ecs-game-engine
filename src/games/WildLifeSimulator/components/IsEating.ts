import Component from "@lib/engine/ecs/Component";
import { IEntity } from "@lib/engine/ecs/Entity";

export default class IsEating implements Component {
    constructor(public target: IEntity, public healthRestore = 0.5){}
}