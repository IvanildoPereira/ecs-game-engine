import Vector2 from "../../../lib/Vector2";
import Component from "../../Component";
import { Animations } from "./Animations";

interface SpriteConfig {
    resource: Resource; // Resource type should represent the image and its state (e.g., `isLoaded` and `image`)
    frameSize?: Vector2;
    hFrames?: number;
    vFrames?: number;
    frame?: number;
    scale?: number;
    position?: Vector2;
    animations?: Animations | null;
}

interface Resource {
    isLoaded: boolean;
    image: HTMLImageElement;
}

export class SpriteComponent extends Component {
    public resource: Resource;
    public frameSize: Vector2;
    public hFrames: number;
    public vFrames: number;
    public frame: number;
    public frameMap: Map<number, Vector2>;
    public scale: number;
    public position: Vector2;
    public animations: Animations | null;

    constructor({
        resource,
        frameSize,
        hFrames,
        vFrames,
        frame,
        scale,
        position,
        animations,
    }: SpriteConfig) {
        super()
        this.resource = resource;
        this.frameSize = frameSize ?? new Vector2(16, 16);
        this.hFrames = hFrames ?? 1;
        this.vFrames = vFrames ?? 1;
        this.frame = frame ?? 0;
        this.frameMap = new Map();
        this.scale = scale ?? 1;
        this.position = position ?? new Vector2(0, 0);
        this.animations = animations ?? null;
        this.buildFrameMap()
    }

    buildFrameMap() {
        let frameCount = 0;
        for (let v=0; v<this.vFrames; v++) {
          for (let h=0; h<this.hFrames; h++) {
            this.frameMap.set(
                frameCount,
                new Vector2(this.frameSize.x * h, this.frameSize.y * v)
            )
            frameCount++;
          }
        }
    }
}