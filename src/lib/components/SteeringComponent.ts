import { ContextMap } from "@lib/systems/ContextSteering/ContextMap";

export default class SteeringComponent {
    contextMap: ContextMap;
    
    constructor(numDirections: number = 16) {
        this.contextMap = new ContextMap(numDirections);
    }
}