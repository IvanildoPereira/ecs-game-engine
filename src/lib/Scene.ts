import { GameEngine } from "./GameEngine";

export abstract class Scene {
  protected game: GameEngine;

  constructor(gameEngine: GameEngine) {
    this.game = gameEngine;
  }

  public abstract update(deltaTime: number): void;

  public abstract render(): void;
}

