import { debuggerManager } from "../../lib/DebuggerManager/index";
import ECS from "../../lib/ecs/ECS";
import { GameEngine } from "../../lib/GameEngine";
import { Scene } from "../../lib/Scene";
import Vector2 from "../../lib/Vector2";
import { GridDebugger, ColliderDebugger, RaycastDebugger, ContextSteeringDebugger } from "../Debuggers/index";
import { loadLevel } from "../loadLevel";
import { AnimationSystem } from "../System/AnimationSystem";
import { CameraMovementSystem } from "../System/CameraMovementSystem";
import CharacterStateSytem from "../System/CharacterStateSytem";
import CollisionSystem from "../System/CollisionSystem";
import ContextSteeringSystem from "../System/ContextSteeringSystem";
import { KeyboardControlSystem } from "../System/KeyboardControlSystem";
import { MouseControlSystem } from "../System/MouseControlSystem";
import NPCMovementSystem from "../System/NPCMovementSystem";
import PhysicsSystem from "../System/PhysicsSystem";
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
        this.ecs.addSystem(new SpriteRenderSystem())
        this.ecs.addSystem(new KeyboardControlSystem())
        this.ecs.addSystem(new AnimationSystem())
        this.ecs.addSystem(new CameraMovementSystem({
            ctx: this.game.ctx,
            worldWidth: level_config.map_config.width,
            worldHeight: level_config.map_config.height
        }))
        this.ecs.addSystem(new CharacterStateSytem())
        this.ecs.addSystem(new NPCMovementSystem())
        this.ecs.addSystem(new MouseControlSystem({
            cameraPosition: this.ecs.getSystem(CameraMovementSystem)?.cameraPosition ?? new Vector2()
        }))
        this.ecs.addSystem(new ContextSteeringSystem())
        this.ecs.addSystem(new CollisionSystem())

        this.ecs.addSystem(new PhysicsSystem())
        this.registerAction('w', 'UP')
        this.registerAction('ArrowUp', 'UP')
        this.registerAction('a', 'LEFT')
        this.registerAction('ArrowLeft', 'LEFT')
        this.registerAction('s', 'DOWN')
        this.registerAction('ArrowDown', 'DOWN')
        this.registerAction('d', 'RIGHT')
        this.registerAction('ArrowRight', 'RIGHT')
        this.registerAction(' ', 'JUMP')

        debuggerManager.addDebugger(new GridDebugger({
            cellSize: level_config.map_config.tile_size.width,
            columns: (level_config.map_config.width / level_config.map_config.tile_size.width),
            rows: (level_config.map_config.height / level_config.map_config.tile_size.width),
            isActive: false
        }))
        debuggerManager.addDebugger(new ColliderDebugger())
        debuggerManager.addDebugger(new RaycastDebugger(false))
        debuggerManager.addDebugger(new ContextSteeringDebugger(false))
    }

    public update(deltaTime: number): void {
        this.ecs.update()
        this.ecs.getSystem(CameraMovementSystem)?.update()
        this.ecs.getSystem(KeyboardControlSystem)?.update()
        this.ecs.getSystem(AnimationSystem)?.update(deltaTime)
        this.ecs.getSystem(CharacterStateSytem)?.update()
        //this.ecs.getSystem(NPCMovementSystem)?.update(deltaTime / 1000)
        this.ecs.getSystem(ContextSteeringSystem)?.update(deltaTime / 1000)

        this.ecs.getSystem(PhysicsSystem)?.update(deltaTime / 1000)
        this.ecs.getSystem(CollisionSystem)?.update()
    }

    public render(ctx: CanvasRenderingContext2D): void {
        this.ecs.getSystem(CameraMovementSystem)?.applyTranslation()
        this.ecs.getSystem(SpriteRenderSystem)?.update(ctx)

        debuggerManager.update({
            ctx,
            ecs: this.ecs
        })

    }
} 