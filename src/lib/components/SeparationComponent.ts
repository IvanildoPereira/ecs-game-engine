interface SeparationComponentConfig{
    radius?: number,
    weight?: number
}

export default class SeparationComponent {
    public radius: number;
    public weight: number

    constructor(configs: SeparationComponentConfig) {
        this.radius = configs.radius ?? 50; 
        this.weight = configs.weight ?? 1
    }
}