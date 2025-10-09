import { TransformComponent } from "../../../ecs/components/index"
import { Animations } from "../../../ecs/components/Sprite/Animations"
import { FrameIndexPattern } from "../../../ecs/components/Sprite/FrameIndexPattern"
import { SpriteComponent } from "../../../ecs/components/Sprite/SpriteComponent"
import Entity from "../../../ecs/Entity"
import Vector2 from "../../../lib/Vector2"
import { KeyboardControlledComponent } from "../../components/KeyboardControlledComponent"
import { resources } from "../../Resource"
import { PICK_UP_DOWN, STAND_DOWN, STAND_LEFT, STAND_RIGHT, STAND_UP, WALK_DOWN, WALK_LEFT, WALK_RIGHT, WALK_UP } from "./heroAnimations"


export class Hero extends Entity {
    constructor(id: number, name: string) {
        super(id, name)
        this.ready()
    }

    ready() {
        this.addComponent(new TransformComponent({
            position: new Vector2(0, 0),
            size: new Vector2(32, 32)
        }))
        this.addComponent(new KeyboardControlledComponent()),
        this.addComponent(new SpriteComponent({
            resource: resources.images.hero,
            frameSize: new Vector2(32, 32),
            hFrames: 3,
            vFrames: 8,
            frame: 1,
            position: new Vector2(0, 0),
            animations: new Animations({
                walkDown: new FrameIndexPattern(WALK_DOWN),
                walkUp: new FrameIndexPattern(WALK_UP),
                walkLeft: new FrameIndexPattern(WALK_LEFT),
                walkRight: new FrameIndexPattern(WALK_RIGHT),
                standDown: new FrameIndexPattern(STAND_DOWN),
                standUp: new FrameIndexPattern(STAND_UP),
                standLeft: new FrameIndexPattern(STAND_LEFT),
                standRight: new FrameIndexPattern(STAND_RIGHT),
                pickUpDown: new FrameIndexPattern(PICK_UP_DOWN),
            })
        }))
    }
}
