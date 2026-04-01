import Component from "@lib/engine/ecs/Component";

export default class isDrinking implements Component {
    constructor(public consumeSpeed: number = 8, public healthRestore = 0.3) {}
}