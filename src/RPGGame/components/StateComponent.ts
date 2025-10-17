import Component from "../../lib/ecs/Component";

interface StateConfig {
    initialState: string;
    canInterrupt?: boolean;
}

export default class StateComponent extends Component {
    public current: string;
    public previous: string;
    public canInterrupt: boolean;

    constructor({initialState, canInterrupt = true}: StateConfig) {
        super();
        this.current = initialState;
        this.previous = initialState;
        this.canInterrupt = canInterrupt;
    }

    changeState(newState: string, canInterrupt = true) {
        if (this.current !== newState && this.canInterrupt) {
            this.previous = this.current;
            this.current = newState;
            this.canInterrupt = canInterrupt;
        }
    }
}