import { debuggerManager } from "@lib/managers/DebuggerManager/index";
import {
    Action,
    ECS,
    eventBus,
    GameEngine,
    IEntity,
    InputEvent,
    Scene,
} from "@lib";
import Vector2 from "@lib/math/Vector2";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import {
    ArriveBehavior,
    AvoidanceBehavior,
    EvadeBehavior,
    FleeBehavior,
    PursueBehavior,
    SeekBehavior,
    SeparationBehavior,
    WanderBehavior,
} from "@lib/systems/ContextSteering/behaviors";
import { GridDebugger, ColliderDebugger, RaycastDebugger, SensorDebugger, UtilityAIDebugger, ContextSteeringDebugger } from "@lib/managers/DebuggerManager/Debuggers/index";
import { loadLevel } from "../scripts/loadLevel";
import { level_config } from "../scripts/level1_config";
import { SensorSearcher } from "../adaptables/SensorObsticleSearcher";
import {
    AnimationSystem,
    AttackSystem,
    BehaviorIconSystem,
    CameraFollowSystem,
    CameraPanSystem,
    CameraRenderSystem,
    CharacterStateSytem,
    CollisionSystem,
    ContextSteeringSystem,
    DamageSystem,
    DeathSystem,
    DrinkingSystem,
    EatingSystem,
    HealthSystem,
    HitSystem,
    KeyboardControlSystem,
    NeedsSystem,
    PhysicsSystem,
    SelectionSystem,
    SensorSystem,
    SpatialGridSystem,
    SpriteRenderSystem,
    UtilityAiSystem,
} from "../Systems";
import { CameraComponent, TransformComponent } from "../components";

export class Level1 extends Scene {
    private ecs = new ECS()
    private spartialGrid = new SpatialGrid()
    private camera: IEntity | null = null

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
            zoom: 1
        }))
        this.ecs.addComponent(camera, new TransformComponent({
            position: new Vector2(),
            size: new Vector2()
        }));
        this.camera = camera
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
        this.ecs.addSystem(new DrinkingSystem())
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
            { strategy: new ArriveBehavior() },
            { strategy: new SeparationBehavior(new SensorSearcher('separation')), autoReset: false },
            { strategy: new AvoidanceBehavior(new SensorSearcher('avoidance')), autoReset: false }
        ]))

        this.ecs.addSystem(new CollisionSystem(this.spartialGrid))
        this.ecs.addSystem(new PhysicsSystem())

        this.ecs.addSystem(new BehaviorIconSystem())

        this.ecs.addSystem(new SpriteRenderSystem())
        this.ecs.addSystem(new SelectionSystem(this.camera!))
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
