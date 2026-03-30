import Component from "@lib/engine/ecs/Component";
import { FOOD_ENUM } from "../bio";

export interface IFood {
  type: FOOD_ENUM;
  amountRemaining?: number;
  consumeSpeed?: number;
}

export default class FoodComponent implements Component {
  public type: FOOD_ENUM;
  public amountRemaining: number;
  public consumeSpeed: number;

  constructor(config: IFood) {
    this.type = config.type;
    this.amountRemaining = config.amountRemaining ?? 10;
    this.consumeSpeed = config.consumeSpeed ?? 8;
  }

  consume(deltaTime: number): number {
    const consumed = Math.min(this.amountRemaining, this.consumeSpeed * deltaTime);
    this.amountRemaining -= consumed;
    return consumed;
  }
}