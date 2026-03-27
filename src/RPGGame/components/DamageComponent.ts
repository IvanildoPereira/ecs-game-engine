import Component from "@lib/engine/ecs/Component";

export default class DamageComponent implements Component{
    constructor(public value = 10, public delay = 300){}
}