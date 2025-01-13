import { GameEngine } from "../../lib/GameEngine";
import Vector2 from "../../lib/Vector2";
import { TransformComponent } from "../components/index";
import { SpriteComponent } from "../components/Sprite/SpriteComponent";
import Entity from "../Entity";
import System from "../System";

export class Locator extends System {
    componentsRequired = new Set<Function>([TransformComponent]);
    update(entities: Set<Entity>): void { 
        entities.forEach((entity) => {
            const transform = entity.getComponent(TransformComponent)
            transform.position.add(new Vector2(1, 0))
        })
    }
}

export class SpriteRender extends System {
    private game: GameEngine;

    constructor(game: GameEngine){
        super();
        this.game = game
    }
    
    componentsRequired = new Set<Function>([SpriteComponent, TransformComponent]);
    
    update(entities: Set<Entity>): void {    
        entities.forEach((entity) => {
            const sprite =  entity.getComponent(SpriteComponent)
            const transform = entity.getComponent(TransformComponent)
            this.updateAnimation(this.game.timeStep, sprite)
            this.render(this.game.ctx, sprite, transform.position)
        })
    }

    updateAnimation(delta: number, sprite: SpriteComponent) {
        if (!sprite.animations) {
          return;
        }

        sprite.animations.step(delta);
        
        sprite.frame = sprite.animations.frame;
    }

    render(ctx: CanvasRenderingContext2D, sprite: SpriteComponent, position: Vector2) {
        if (!sprite.resource.isLoaded) {
          return;
        }
    
        // Find the correct sprite sheet frame to use
        let frameCoordX = 0;
        let frameCoordY = 0;
        const frame = sprite.frameMap.get(sprite.frame);
        if (frame) {
          frameCoordX = frame.x;
          frameCoordY = frame.y;
        }
    
        const frameSizeX = sprite.frameSize.x;
        const frameSizeY = sprite.frameSize.y;
    
        ctx.drawImage(
            sprite.resource.image,
            frameCoordX,
            frameCoordY, // Top Y corner of frame
            frameSizeX, //How much to crop from the sprite sheet (X)
            frameSizeY, //How much to crop from the sprite sheet (Y)
            position.x, //Where to place this on canvas tag X (0)
            position.y, //Where to place this on canvas tag Y (0)
            frameSizeX * sprite.scale, //How large to scale it (X)
            frameSizeY * sprite.scale, //How large to scale it (Y)
        );
      }
}