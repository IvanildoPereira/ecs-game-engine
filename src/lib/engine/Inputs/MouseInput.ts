import Vector2 from "@lib/systems/Physics/Vector2";
import { Action, ActionState } from "./Action";

export class MouseInput {
  private onActionCallback: (action: Action) => void;
  private element: HTMLElement;
  private isDown: boolean = false;
  private isDragging: boolean = false;

  constructor(element: HTMLElement, onActionCallback: (action: Action) => void) {
    this.element = element;
    this.onActionCallback = onActionCallback;
    this.addEventListeners();
  }

  private addEventListeners(): void {
    this.element.addEventListener("mousedown", (e) => {
      if (e.button === 0) this.isDown = true;
      this.emit(e.button === 2 ? "MOUSE_RIGHT" : "MOUSE_LEFT", "START", e);
    });

    this.element.addEventListener("mousemove", (e) => {
      if (this.isDown) {
        this.emit("MOUSE_DRAG", this.isDragging ? "HOLD" : "START", e);
        this.isDragging = true;
      } else {
        this.emit("MOUSE_MOVE", "START", e);
        this.emit("MOUSE_MOVE", "END", e);
      }
    });

    this.element.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        this.isDown = false;
        if (this.isDragging) {
          this.emit("MOUSE_DRAG", "END", e);
          this.isDragging = false;
        }
      }
      this.emit(e.button === 2 ? "MOUSE_RIGHT" : "MOUSE_LEFT", "END", e);
    });

    window.addEventListener("wheel", (e) => {
      e.preventDefault();
      const position = this.getPos(e);
      const payload = { deltaY: e.deltaY };

      this.onActionCallback(new Action({ name: "Mouse", type: "MOUSE_WHEEL", position, payload, state: "START" }));
      this.onActionCallback(new Action({ name: "Mouse", type: "MOUSE_WHEEL", position, payload, state: "END" }));
    }, { passive: false, capture: true });

    this.element.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  private emit(type: string, state: ActionState, e: MouseEvent): void {
    this.onActionCallback(new Action({ name: "Mouse", type, position: this.getPos(e), state }));
  }

  private getPos(e: MouseEvent): Vector2 {
    const rect = this.element.getBoundingClientRect();
    return new Vector2(e.clientX - rect.left, e.clientY - rect.top);
  }
}