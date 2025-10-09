import Entity from "../../../ecs/Entity"
import Vector2 from "../../../lib/Vector2"
import AnimationComponent from "../../components/AnimationComponent"
import CameraFollowComponent from "../../components/CameraFollowComponent"
import { KeyboardControlledComponent } from "../../components/KeyboardControlledComponent"
import RigidBodyComponent from "../../components/RigidBodyComponent"
import SpriteComponent from "../../components/SpriteComponent"
import StateComponent from "../../components/StateComponent"
import TransformComponent from "../../components/TransformComponent"
import { resources } from "../../Resource"
export class Hero extends Entity {
    constructor(id: number, name: string) {
        super(id, name)
        this.ready()
    }

    ready() {
        this.addComponent(new TransformComponent({
            position: new Vector2(150, 500),
            size: new Vector2(32, 48)
        }))
        this.addComponent(new RigidBodyComponent())
        this.addComponent(new KeyboardControlledComponent())
        this.addComponent(new SpriteComponent({
            resource: resources.images.hero,
            sheetColumns: 4,
            sheetRows: 4,
            currentFrame: 0,
            order: 2
        }))
        this.addComponent(new StateComponent({
            initialState: 'STANDING_DOWN',
        }))
        this.addComponent(new AnimationComponent({
            'WALKING_DOWN': {
                startFrame: 0, endFrame: 3, frameTime: 250, loop: true
            },
            'WALKING_LEFT': {
                startFrame: 4, endFrame: 7, frameTime: 250, loop: true
            },
            'WALKING_RIGHT': {
                startFrame: 8, endFrame: 11, frameTime: 250, loop: true
            },
            'WALKING_UP': {
                startFrame: 12, endFrame: 15, frameTime: 250, loop: true
            },
            
            'STANDING_DOWN': {
                startFrame: 0, endFrame: 0, frameTime: 250, loop: false
            },
            'STANDING_RIGHT': {
                startFrame: 8, endFrame: 8, frameTime: 250, loop: false
            },
            'STANDING_UP': {
                startFrame: 12, endFrame: 12, frameTime: 250, loop: false
            },
            'STANDING_LEFT': {
                startFrame: 4, endFrame: 4, frameTime: 250, loop: false
            }
        }, 
        this.getComponent(StateComponent).current))    
        this.addComponent(new CameraFollowComponent())   
    }
}
