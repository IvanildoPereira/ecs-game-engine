import { debuggerManager } from "../../lib/DebuggerManager/index";
import ECS from "../../lib/ecs/ECS";
import { GameEngine } from "../../lib/GameEngine";
import { Scene } from "../../lib/Scene";
import SpatialGrid from "../../lib/SpartialGrid";
import Vector2 from "../../lib/Vector2";
import { GridDebugger, ColliderDebugger, RaycastDebugger, SensorDebugger, UtilityAIDebugger, ContextSteeringDebugger } from "../Debuggers/index";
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
import UtilityAiSystem from "../System/UtilityAiSystem";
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
        this.ecs.updateSystems({
            deltaTime: deltaTime / 1000,
            deltaTimeInMs: deltaTime,
        })
    }

    public render(ctx: CanvasRenderingContext2D): void {
        this.ecs.getSystem(CameraMovementSystem)?.render()
        this.ecs.getSystem(SpriteRenderSystem)?.render(ctx)

        debuggerManager.update({
            ctx,
            ecs: this.ecs
        })
    }

    private initSystems() {
        this.ecs.addSystem(new CameraMovementSystem({
            ctx: this.game.ctx,
            worldWidth: level_config.map_config.width,
            worldHeight: level_config.map_config.height
        }))
        this.ecs.addSystem(new AnimationSystem())
        this.ecs.addSystem(new CharacterStateSytem())
        this.ecs.addSystem(new SpatialGridSystem(this.spartialGrid))        

        this.ecs.addSystem(new KeyboardControlSystem())
        this.ecs.addSystem(new MouseControlSystem({
            cameraPosition: this.ecs.getSystem(CameraMovementSystem)?.cameraPosition ?? new Vector2()
        }))

        this.ecs.addSystem(new SensorSystem(this.spartialGrid))
        this.ecs.addSystem(new UtilityAiSystem())
        //this.ecs.addSystem(new NPCMovementSystem())
        this.ecs.addSystem(new ContextSteeringSystem())

        this.ecs.addSystem(new CollisionSystem(this.spartialGrid))
        this.ecs.addSystem(new PhysicsSystem())

        this.ecs.addSystem(new SpriteRenderSystem())
    }

    private initDebugs() {
        debuggerManager.addDebugger(new GridDebugger({
            cellSize: level_config.map_config.tile_size.width,
            columns: (level_config.map_config.width / level_config.map_config.tile_size.width),
            rows: (level_config.map_config.height / level_config.map_config.tile_size.width),
            isActive: false
        }))
        debuggerManager.addDebugger(new ColliderDebugger())
        debuggerManager.addDebugger(new ContextSteeringDebugger())
        debuggerManager.addDebugger(new SensorDebugger(false))
        debuggerManager.addDebugger(new UtilityAIDebugger(false))
        debuggerManager.addDebugger(new RaycastDebugger(true))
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