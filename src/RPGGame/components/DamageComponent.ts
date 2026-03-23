import Component from "@lib/engine/ecs/Component";

export default class DamageComponent implements Component{
    constructor(public delay = 300, public value = 10){}
}