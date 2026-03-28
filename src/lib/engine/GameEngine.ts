import { Scene } from "./Scene";
import { Action } from "./Inputs/Action";

interface IGameConfig {
    canvas_id: string,
    fps?: number,
    game_width?: number,
    game_height?: number,
    current_scene?: {
        name: string,
        scene: (game_engine: GameEngine) => Scene
    }
}

const DEFAULT_FPS = 60;

export class GameEngine {
    private canvas: HTMLCanvasElement;
    private _ctx: CanvasRenderingContext2D

    private currentSceneName: string;
    private scenes: Map<string, Scene>;

    private lastFrameTime: number;
    private accumulatedTime: number;
    public readonly timeStep: number;
    private rafId: number | null;
    private isRunning: boolean;
    private isPaused: boolean = false;
    private isStepMode: boolean = false;
    private shouldStep: boolean = false;

    get ctx() {
        return this._ctx
    }

    constructor(configs: IGameConfig) {
        this.canvas = document.querySelector<HTMLCanvasElement>(configs?.canvas_id)! as HTMLCanvasElement;
        this._ctx = this.canvas!.getContext("2d")! as CanvasRenderingContext2D;

        this.canvas.width = configs?.game_width || 1000;
        this.canvas.height = configs?.game_height || 800;

        this.lastFrameTime = 0;
        this.accumulatedTime = 0;
        this.timeStep = 1000 / (configs?.fps || DEFAULT_FPS);
        this.rafId = null;
        this.isRunning = false;

        this.scenes = configs.current_scene ? new Map().set(
            configs.current_scene.name,
            configs.current_scene.scene(this)
        ) : new Map();

        this.currentSceneName = configs.current_scene ? configs.current_scene.name : '';
    }

    private currentScene(): Scene | undefined {
        return this.scenes.get(this.currentSceneName);
    }

    public changeScene(name: string, scene: Scene): void {
        this.currentSceneName = name;
        this.scenes.set(name, scene);
    }

    private update(deltaTime: number): void {
        const scene = this.currentScene();
        if (scene) {
            scene.update(deltaTime);
        }
    }

    public handleInput(rawAction: Action): void {
        const scene = this.currentScene();
        if (scene) {
            scene.getInputManager().handleRaw(rawAction);
        }
    }

    private render(): void {
        const scene = this.currentScene();
        if (scene) {
            scene.render(this.ctx);
        }
    }

    private mainLoop = (timestamp: number): void => {
        if (!this.isRunning) return;

        const deltaTime = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.save();

        if (!this.isPaused) {
            if (this.isStepMode) this.runStepUpdate();
            else this.runNormalUpdate(deltaTime);
        }

        this.render();
        this.ctx.restore();

        this.rafId = requestAnimationFrame(this.mainLoop);
    };

    public start(): void {
        if (!this.isRunning) {
            this.isRunning = true;
            this.rafId = requestAnimationFrame(this.mainLoop);
        }
    }

    public stop(): void {
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
        this.isRunning = false;
    }

    private runNormalUpdate(deltaTime: number): void {
        this.accumulatedTime += deltaTime;
        while (this.accumulatedTime >= this.timeStep) {
            this.update(this.timeStep); // Here, we pass the fixed time step size.
            this.accumulatedTime -= this.timeStep;
        }
    }

    private runStepUpdate(): void {
        if (this.shouldStep) {
            this.update(this.timeStep);
            this.shouldStep = false;
        }
    }

    public pause(): void { this.isPaused = true; }
    public resume(): void { this.isPaused = false; }
    public togglePause(): void { this.isPaused = !this.isPaused; }
    public isStepModeEnabled(): boolean { return this.isStepMode; }
    public toggleStepMode(): void { this.isStepMode = !this.isStepMode; }
    public nextFrame(): void { this.shouldStep = true; }
}
