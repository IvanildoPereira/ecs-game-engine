import System, { SystemContext } from "@lib/engine/ecs/System";
import { SpriteComponent, TransformComponent } from "@lib/components/index";
export default class SpriteRenderSystem extends System {
  componentsRequired = new Set<Function>([SpriteComponent, TransformComponent]);

  constructor() {
    super();
  }

  public update(args: SystemContext): void {

  }

  render(ctx: CanvasRenderingContext2D): void {
    const sortedEntities = [...this.getSystemEntities()].sort((a, b) => {
      const spriteA = a.getComponent(SpriteComponent);
      const spriteB = b.getComponent(SpriteComponent);
      return spriteA.order - spriteB.order;
    });

    sortedEntities.forEach((entity) => {
      const sprite = entity.getComponent(SpriteComponent)
      const transform = entity.getComponent(TransformComponent)
      this.drawSprite(ctx, sprite, transform)
    })
  }


  drawSprite(ctx: CanvasRenderingContext2D, sprite: SpriteComponent, transform: TransformComponent) {
    if (!sprite.resource) {
      return;
    }

    const spreadSheetWidth = transform.size.x;
    const spreadSheetHeight = transform.size.y;

    const currentFrame = sprite.currentFrame;
    const columns = sprite.sheetColumns;

    const frameCoordX = (currentFrame % columns) * spreadSheetWidth;
    const frameCoordY = Math.floor(currentFrame / columns) * spreadSheetHeight;

    ctx.save();

    if (sprite.ctxConfigs) {
      Object.entries(sprite.ctxConfigs).forEach(([key, value]) => {
        (ctx as any)[key] = value;
      });
    }

    ctx.drawImage(
      sprite.resource,
      frameCoordX,
      frameCoordY, // Top Y corner of frame
      spreadSheetWidth, //How much to crop from the sprite sheet (X)
      spreadSheetHeight, //How much to crop from the sprite sheet (Y)
      transform.position.x, //Where to place this on canvas tag X (0)
      transform.position.y, //Where to place this on canvas tag Y (0)
      spreadSheetWidth * transform.scale, //How large to scale it (X)
      spreadSheetHeight * transform.scale, //How large to scale it (Y)
    );

    ctx.restore()
  }
}