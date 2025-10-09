import ECS from "../../ecs/ECS";
import { GameEngine } from "../../lib/GameEngine";
import { Scene } from "../../lib/Scene";
import { Hero } from "../Entities/Hero/Hero";
import { loadLevel } from "../loadLevel";
import { AnimationSystem } from "../System/AnimationSystem";
import { CameraMovementSystem } from "../System/CameraMovementSystem";
import { KeyboardControlSystem } from "../System/KeyboardControlSystem";
import { SpriteRenderSystem } from "../System/SpriteRenderSystem";
import { level_config } from "./scripts/level1_config";

export class Level1 extends Scene {
    private ecs = new ECS()

    constructor(game: GameEngine) {
        super(game);
        this.ready()
    }

    ready() {
        loadLevel(level_config, this.ecs)
        this.ecs.addEntity(new Hero(0, 'Hero'))
        this.ecs.addSystem(new SpriteRenderSystem())
        this.ecs.addSystem(new KeyboardControlSystem())
        this.ecs.addSystem(new AnimationSystem())
        this.ecs.addSystem(new CameraMovementSystem({
            ctx: this.game.ctx,
            worldWidth: level_config.map_config.width,
            worldHeight: level_config.map_config.height
        }))
        this.registerAction('w', 'UP')
        this.registerAction('ArrowUp', 'UP')
        this.registerAction('a', 'LEFT')
        this.registerAction('ArrowLeft', 'LEFT')
        this.registerAction('s', 'DOWN')
        this.registerAction('ArrowDown', 'DOWN')
        this.registerAction('d', 'RIGHT')
        this.registerAction('ArrowRight', 'RIGHT')
        this.registerAction(' ', 'JUMP')
    }

    public update(deltaTime: number): void {
        this.ecs.update()
        this.ecs.getSystem(CameraMovementSystem)?.update()
        this.ecs.getSystem(KeyboardControlSystem)
        this.ecs.getSystem(AnimationSystem)?.update(deltaTime)
    }

    public render(ctx: CanvasRenderingContext2D): void {
        this.ecs.getSystem(CameraMovementSystem)?.applyTranslation()
        this.ecs.getSystem(SpriteRenderSystem)?.update(ctx)
    }
} 