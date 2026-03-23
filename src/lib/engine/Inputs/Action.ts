import Vector2 from "@lib/systems/Physics/Vector2";

export class Action {
  name: string;
  type: string;
  pos: Vector2;

  constructor(name: string, type: string, pos: Vector2 = new Vector2(0, 0)) {
    this.name = name;
    this.type = type;
    this.pos = pos;
  }

  toString(): string {
    return `Action(name: ${this.name}, type: ${this.type}, pos: (${this.pos.x}, ${this.pos.y}))`;
  }
}
