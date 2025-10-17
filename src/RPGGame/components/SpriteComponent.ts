import Component from "../../lib/ecs/Component";
interface SpriteConfig {
    resource?: HTMLImageElement;
    currentFrame?: number;
    sheetColumns?: number;
    sheetRows?: number;
    order?: number;
}
export default class SpriteComponent extends Component {
    public resource?: HTMLImageElement;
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