import Component from "@lib/engine/ecs/Component";

export default class HitboxInfoComponent implements Component{
    constructor(public lifespan = 1000, public hasHit = false){}
}