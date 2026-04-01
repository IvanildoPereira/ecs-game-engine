import { IEntity } from "@lib/engine/ecs";
import Component from "@lib/engine/ecs/Component";

export default class TriggerEventComponent implements Component {
    others: IEntity[] = [];

    add(other: IEntity) {
        this.others.push(other);
    }

    clear() {
        this.others.length = 0;
    }
}