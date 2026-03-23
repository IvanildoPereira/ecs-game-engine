import Component from "@lib/engine/ecs/Component";

interface StateConfig {
    initialState: string;
    canInterrupt?: boolean;
}

export default class StateComponent implements Component {
    public current: string;
    public previous: string;
    public canInterrupt: boolean;
    public lastChangeTime: number;

    constructor({initialState, canInterrupt = true}: StateConfig) {
        this.current = initialState;
        this.previous = initialState;
        this.canInterrupt = canInterrupt;
        this.lastChangeTime = performance.now() / 1000;
    }

    changeState(newState: string, canInterrupt = true) {
        if (this.current !== newState && this.canInterrupt) {
            this.previous = this.current;
            this.current = newState;
            this.canInterrupt = canInterrupt;
            this.lastChangeTime = performance.now() / 1000;
        }
    }
}