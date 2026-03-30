import Component from "@lib/engine/ecs/Component";

export default class HealthComponent implements Component{
    constructor(public value = 100){}
}