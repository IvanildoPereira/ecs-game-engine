import Component from "@lib/engine/ecs/Component";

export interface HungerComponentConfig {
    value?: number
    rate?: number
    damageThreshold?: number
    damageRate?: number
    tickInterval?: number
}
export default class HungerComponent implements Component {
    value: number
    rate: number
    damageThreshold: number
    damageRate: number
    tickAccumulator: number = 0
    tickInterval: number

    constructor(config: HungerComponentConfig = {}) {
        this.value = config.value ?? 0
        this.rate = config.rate ?? 0.5
        this.damageThreshold = config.damageThreshold ?? 80
        this.damageRate = config.damageRate ?? 5
        this.tickInterval = config.tickInterval ?? 3000
    }
}