import { debuggerManager } from "@lib/managers/DebuggerManager/index";
import ECS from "@lib/engine/ecs/ECS";
import { GameEngine } from "@lib/engine/GameEngine";
import { Scene } from "@lib/engine/Scene";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import { GridDebugger, ColliderDebugger, RaycastDebugger, SensorDebugger, UtilityAIDebugger, ContextSteeringDebugger } from "@lib/managers/DebuggerManager/Debuggers/index";
import { loadLevel } from "../scripts/loadLevel";
import { AnimationSystem } from "@lib/systems/Animation/AnimationSystem";
import { CameraMovementSystem } from "../System/CameraMovementSystem";
import CharacterStateSytem from "../System/CharacterStateSytem";
import CollisionSystem from "@lib/systems/CollisionSystem";
import { KeyboardControlSystem } from "../System/KeyboardControlSystem";
import PhysicsSystem from "@lib/systems/Physics/PhysicsSystem";
import SensorSystem from "@lib/systems/SensorSystem";
import SpatialGridSystem from "@lib/systems/SpatialGridSystem";
import { SpriteRenderSystem } from "@lib/systems/SpriteRenderSystem";
import UtilityAiSystem from "@lib/systems/UtilityAi/UtilityAiSystem";
import { level_config } from "../scripts/level1_config";
import AttackSystem from "../System/AttackSystem";
import HitSystem from "../System/HitSystem";
import DamageSystem from "../System/DamageSystem";
import ContextSteeringSystem from "@lib/systems/ContextSteering/ContextSteeringSystem";
import { WanderBehavior } from "@lib/systems/ContextSteering/behaviors/WanderBehavior";
import { FleeBehavior } from "@lib/systems/ContextSteering/behaviors/FleeBehavior";
import { SeekBehavior } from "@lib/systems/ContextSteering/behaviors/SeekBehavior";
import { AvoidanceBehavior } from "@lib/systems/ContextSteering/behaviors/AvoidanceBehavior";
import { SensorSearcher } from "../adaptables/SensorObsticleSearcher";
import { SeparationBehavior } from "@lib/systems/ContextSteering/behaviors/SeparationBehavior";
import { PursueBehavior } from "@lib/systems/ContextSteering/behaviors/PursueBehavior";
import { EvadeBehavior } from "@lib/systems/ContextSteering/behaviors/EvadeBehavior";
import NeedsSystem from "../System/NeedSystem";
import DeathSystem from "../System/DeathSystem";
import HealthSystem from "../System/HealthSystem";
import EatingSystem from "../System/EatingSystem";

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



        this.ecs.addSystem(new SpatialGridSystem(this.spartialGrid))

        this.ecs.addSystem(new KeyboardControlSystem())

        this.ecs.addSystem(new EatingSystem())
        this.ecs.addSystem(new DamageSystem())
        this.ecs.addSystem(new NeedsSystem())
        this.ecs.addSystem(new HealthSystem())

        this.ecs.addSystem(new AttackSystem())
        this.ecs.addSystem(new HitSystem())
        

        this.ecs.addSystem(new AnimationSystem())
        this.ecs.addSystem(new CharacterStateSytem())

        this.ecs.addSystem(new DeathSystem())

        this.ecs.addSystem(new SensorSystem(this.spartialGrid))
        this.ecs.addSystem(new UtilityAiSystem())

        this.ecs.addSystem(new ContextSteeringSystem([
            { strategy: new WanderBehavior() },
            { strategy: new FleeBehavior() },
            { strategy: new SeekBehavior() },
            { strategy: new PursueBehavior() },
            { strategy: new EvadeBehavior() },
            { strategy: new SeparationBehavior(new SensorSearcher('separation')), autoReset: false },
            { strategy: new AvoidanceBehavior(new SensorSearcher('avoidance')), autoReset: false }
        ]))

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
        debuggerManager.addDebugger(new ColliderDebugger(false))
        debuggerManager.addDebugger(new ContextSteeringDebugger(false))
        debuggerManager.addDebugger(new SensorDebugger(true))
        debuggerManager.addDebugger(new UtilityAIDebugger(false))
        debuggerManager.addDebugger(new RaycastDebugger(false))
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