import Component from "../../lib/ecs/Component";

interface AvoidanceComponentConfigs{
    radius: number;
    strength?: number
    weight?: number
}

export default class AvoidanceComponent extends Component{
    public radius: number; // how far to look for obstacles
    public strength: number; // how strongly to steer away
    public weight: number
    
    constructor(configs: AvoidanceComponentConfigs) {
        super();
        this.radius = configs.radius ?? 1;
        this.strength = configs.strength ?? 1;
        this.weight = configs.weight ?? 2.5
    }
}