import { debuggerManager } from "../../lib/DebuggerManager/index";
import ECS from "../../lib/ecs/ECS";
import { GameEngine } from "../../lib/GameEngine";
import { Scene } from "../../lib/Scene";
import SpatialGrid from "../../lib/SpartialGrid";
import Vector2 from "../../lib/Vector2";
import { GridDebugger, ColliderDebugger, RaycastDebugger, ContextSteeringDebugger, SensorDebugger } from "../Debuggers/index";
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
import SensorSystem from "../System/SensorSystem";
import SpatialGridSystem from "../System/SpatialGridSystem";
import { SpriteRenderSystem } from "../System/SpriteRenderSystem";
import { level_config } from "./scripts/level1_config";

export class Level1 extends Scene {
    private ecs = new ECS()
    private spartialGrid = new SpatialGrid()

    constructor(game: GameEngine) {
        super(game);
        this.ready()
    }

    ready() {
        loadLevel(level_config, this.ecs)
        this.spartialGrid.init({
            size: level_config.map_config.tile_size.width,
            columns: (level_config.map_config.width / level_config.map_config.tile_size.width),
            rows: (level_config.map_config.height / level_config.map_config.tile_size.width),
        })
        this.initActions();
        this.initSystems()
        this.initDebugs();
    }

    public update(deltaTime: number): void {
        this.ecs.update()
        this.ecs.getSystem(CameraMovementSystem)?.update()
        this.ecs.getSystem(AnimationSystem)?.update(deltaTime)
        this.ecs.getSystem(CharacterStateSytem)?.update()
        this.ecs.getSystem(SpatialGridSystem)?.update()
        this.ecs.getSystem(SensorSystem)?.update()
        //this.ecs.getSystem(NPCMovementSystem)?.update(deltaTime / 1000)
        
        this.ecs.getSystem(ContextSteeringSystem)?.update(deltaTime / 1000)
        this.ecs.getSystem(KeyboardControlSystem)?.update()
        this.ecs.getSystem(PhysicsSystem)?.update(deltaTime /1000)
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

    private initSystems() {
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
        this.ecs.addSystem(new SpatialGridSystem(this.spartialGrid))
        this.ecs.addSystem(new SensorSystem(this.spartialGrid))
        this.ecs.addSystem(new ContextSteeringSystem())
        this.ecs.addSystem(new CollisionSystem(this.spartialGrid))
        this.ecs.addSystem(new PhysicsSystem())
    }

    private initDebugs() {
        debuggerManager.addDebugger(new GridDebugger({
            cellSize: level_config.map_config.tile_size.width,
            columns: (level_config.map_config.width / level_config.map_config.tile_size.width),
            rows: (level_config.map_config.height / level_config.map_config.tile_size.width),
            isActive: false
        }))
        debuggerManager.addDebugger(new ColliderDebugger())
        
        debuggerManager.addDebugger(new ContextSteeringDebugger(false))
        debuggerManager.addDebugger(new SensorDebugger(true))
        //debuggerManager.addDebugger(new RaycastDebugger(true))
    }

    private initActions() {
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
} 