import Component from "@lib/engine/ecs/Component";

export default class HungerComponent implements Component{
    value = 80
    rate = 1
    damageThreshold = 80
    damageRate  = 5
    tickAccumulator = 0
    tickInterval = 3000
}