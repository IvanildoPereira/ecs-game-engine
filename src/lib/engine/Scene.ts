import { GameEngine } from "./GameEngine";
import { Action } from "./Inputs/Action";
import { InputBinding, InputManager } from "./Inputs/InputManager";

export abstract class Scene {
  protected game: GameEngine;
  private inputManager: InputManager = new InputManager();

  constructor(gameEngine: GameEngine) {
    this.game = gameEngine;

    this.inputManager.onAction((action: Action) => {
      this.onAction(action);
    });
  }
  
  public abstract update(deltaTime: number): void;

  public abstract render(ctx: CanvasRenderingContext2D): void;

  protected setupActions(actions: InputBinding[]): void {
    this.inputManager.setup(actions);
  }

  protected registerAction(actionName: string, keys: string[]): void {
    this.inputManager.bind(actionName, keys);
  }

  protected abstract onAction(action: Action): void;

  public getInputManager(): InputManager {
    return this.inputManager;
  }
}

