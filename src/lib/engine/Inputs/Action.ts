import Vector2 from "@lib/systems/Physics/Vector2";

export type ActionState = "START" | "HOLD" | "END";

export interface IActionOptions {
  name: string;
  type: string;
  position?: Vector2 | null;
  payload?: any;
  state?: ActionState;
}

export class Action {
  public readonly name: string;
  public readonly type: string;
  public readonly position: Vector2 | null;
  public readonly payload: any;
  public readonly state: ActionState;

  constructor(options: IActionOptions) {
    this.name = options.name;
    this.type = options.type;
    this.position = options.position ?? null;
    this.payload = options.payload ?? {};
    this.state = options.state ?? "START";
  }
}
