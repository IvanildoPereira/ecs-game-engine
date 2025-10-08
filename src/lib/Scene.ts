import { GameEngine } from "./GameEngine";
import { Action } from "./Inputs/Action";

export abstract class Scene {
  protected game: GameEngine;
  private actionMap: Map<string, string> = new Map();

  constructor(gameEngine: GameEngine) {
    this.game = gameEngine;
  }
  
  public abstract update(deltaTime: number): void;

  registerAction(key: string, actionName: string): void {
    this.actionMap.set(key, actionName);
  }

  getActionMap(): Map<string, string> {
    return this.actionMap;
  }

  public abstract doAction(action: Action): void;
}

