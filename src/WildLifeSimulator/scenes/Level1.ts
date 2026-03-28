import { debuggerManager } from "@lib/managers/DebuggerManager/index";
import ECS from "@lib/engine/ecs/ECS";
import { GameEngine } from "@lib/engine/GameEngine";
import { Scene } from "@lib/engine/Scene";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import { GridDebugger, ColliderDebugger, RaycastDebugger, SensorDebugger, UtilityAIDebugger, ContextSteeringDebugger } from "@lib/managers/DebuggerManager/Debuggers/index";
import { loadLevel } from "../scripts/loadLevel";
import { AnimationSystem } from "@lib/systems/Animation/AnimationSystem";
import CharacterStateSytem from "../Systems/CharacterStateSytem";
import CollisionSystem from "@lib/systems/CollisionSystem";
import { KeyboardControlSystem } from "../Systems/KeyboardControlSystem";
import PhysicsSystem from "@lib/systems/Physics/PhysicsSystem";
import SensorSystem from "@lib/systems/SensorSystem";
import SpatialGridSystem from "@lib/systems/SpatialGridSystem";
import { SpriteRenderSystem } from "@lib/systems/SpriteRenderSystem";
import UtilityAiSystem from "@lib/systems/UtilityAi/UtilityAiSystem";
import { level_config } from "../scripts/level1_config";
import AttackSystem from "../Systems/AttackSystem";
import HitSystem from "../Systems/HitSystem";
import DamageSystem from "../Systems/DamageSystem";
import ContextSteeringSystem from "@lib/systems/ContextSteering/ContextSteeringSystem";
import { WanderBehavior } from "@lib/systems/ContextSteering/behaviors/WanderBehavior";
import { FleeBehavior } from "@lib/systems/ContextSteering/behaviors/FleeBehavior";
import { SeekBehavior } from "@lib/systems/ContextSteering/behaviors/SeekBehavior";
import { AvoidanceBehavior } from "@lib/systems/ContextSteering/behaviors/AvoidanceBehavior";
import { SensorSearcher } from "../adaptables/SensorObsticleSearcher";
import { SeparationBehavior } from "@lib/systems/ContextSteering/behaviors/SeparationBehavior";
import { PursueBehavior } from "@lib/systems/ContextSteering/behaviors/PursueBehavior";
import { EvadeBehavior } from "@lib/systems/ContextSteering/behaviors/EvadeBehavior";
import NeedsSystem from "../Systems/NeedSystem";
import DeathSystem from "../Systems/DeathSystem";
import HealthSystem from "../Systems/HealthSystem";
import EatingSystem from "../Systems/EatingSystem";
import { Action } from "@lib/engine/Inputs/Action";
import { eventBus } from "@lib/managers/EventBus";
import { InputEvent } from "@lib/engine/Inputs/events";
import { CameraRenderSystem } from "../Systems/CameraRenderSystem";
import { CameraPanSystem } from "../Systems/CameraPanSystem";
import { CameraComponent, TransformComponent } from "../components";
import Vector2 from "@lib/systems/Physics/Vector2";
import { CameraFollowSystem } from "../Systems/CameraFollowSystem";
import { BehaviorIconSystem } from "../Systems/BehaviorIconSystem";

export class Level1 extends Scene {
    private ecs = new ECS()
    private spartialGrid = new SpatialGrid()

    constructor(game: GameEngine) {
        super(game);
        this.ready()
    }

    ready() {
        this.spartialGrid.init({
            size: level_config.map_config.tile_size.width,
            columns: (level_config.map_config.width / level_config.map_config.tile_size.width),
            rows: (level_config.map_config.height / level_config.map_config.tile_size.width),
        })
        loadLevel(level_config, this.ecs, this.spartialGrid)
        this.createCameraEntity()
        this.setupActions(level_config.inputs || []);
        this.initSystems()
        this.initDebugs();
    }

    public createCameraEntity() {
        let camera = this.ecs.addEntity()
        camera.name = 'camera'
        this.ecs.addComponent(camera, new CameraComponent({
            worldSize: new Vector2(level_config.map_config.width, level_config.map_config.height),
            viewport: new Vector2(this.game.ctx.canvas.width, this.game.ctx.canvas.height),
        }))
        this.ecs.addComponent(camera, new TransformComponent({
            position: new Vector2(),
            size: new Vector2()
        }));
    }

    public update(deltaTime: number): void {
        this.ecs.update()
        this.ecs.updateSystems({
            deltaTime: deltaTime / 1000,
            deltaTimeInMs: deltaTime,
        })
    }

    public render(ctx: CanvasRenderingContext2D): void {
        this.ecs.getSystem(CameraRenderSystem)?.render()
        this.ecs.getSystem(SpriteRenderSystem)?.render(ctx)
        this.ecs.getSystem(BehaviorIconSystem)?.render(ctx)

        debuggerManager.update({
            ctx,
            ecs: this.ecs
        })
    }

    protected onAction(action: Action): void {
        console.log('Action received in scene:', action);
        eventBus.emit(InputEvent, new InputEvent(action))
        if (action.name === 'TOGGLE_PAUSE' && action.state === 'START') {
            this.game.togglePause();
        }

        if (action.name === 'TOGGLE_STEP_MODE' && action.state === 'START') {
            this.game.toggleStepMode();
        }

        if (action.name === 'NEXT_FRAME' && ['START', 'HOLD'].includes(action.state)) {
            if (this.game.isStepModeEnabled()) {
                this.game.nextFrame();
            }
        }
    }

    private initSystems() {
        this.ecs.addSystem(new CameraRenderSystem({
            ctx: this.game.ctx,
        }))

        this.ecs.addSystem(new CameraPanSystem())

        this.ecs.addSystem(new SpatialGridSystem(this.spartialGrid))

        this.ecs.addSystem(new CameraFollowSystem())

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

        this.ecs.addSystem(new BehaviorIconSystem())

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
        debuggerManager.addDebugger(new SensorDebugger(false))
        debuggerManager.addDebugger(new UtilityAIDebugger(false))
        debuggerManager.addDebugger(new RaycastDebugger(false))
    }
} 