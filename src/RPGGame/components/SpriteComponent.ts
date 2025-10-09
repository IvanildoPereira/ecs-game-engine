import Component from "../../ecs/Component";
import Vector2 from "../../lib/Vector2";

interface SpriteConfig {
    resource: Resource;
    frameSize?: Vector2;
    currentFrame?: number;
    sheetColumns?: number;
    sheetRows?: number;
    order?: number;
}

interface Resource {
    isLoaded: boolean;
    image: HTMLImageElement;
}

export default class SpriteComponent extends Component {
    public resource: Resource;
    public currentFrame: number = 0;
    public sheetColumns: number;
    public sheetRows: number;
    public order: number = 0;

    constructor({
        resource,
        sheetColumns,
        sheetRows,
        currentFrame,
        order = 0,
    }: SpriteConfig) {
        super()
        this.resource = resource;
        this.currentFrame = currentFrame ?? 0;
        this.sheetColumns = sheetColumns ?? 1;
        this.sheetRows = sheetRows ?? 1;
        this.order = order ?? 0;
    }
}