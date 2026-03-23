import Vector2 from "@lib/systems/Physics/Vector2";
import { Action } from "./Action";

export class MouseInput {
  private onActionCallback: (action: Action) => void;
  private element: HTMLElement;

  constructor(element: HTMLElement,  onActionCallback: (action: Action) => void) {
    this.element = element;
    this.onActionCallback = onActionCallback;
    this.addEventListeners();
  }

  private addEventListeners(): void {
    this.element.addEventListener("click", (event) => this.handleClick(event, "CLICK"));

    this.element.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      this.handleClick(event, "RIGHT_CLICK");
    });

    this.element.addEventListener("mousemove", (event) => this.handleClick(event, "MOVE"));
  }

  private handleClick(event: MouseEvent, actionType: string): void {
    const worldPos = this.mouseCoordinatesElement(event);

    const actionName =
      actionType === "RIGHT_CLICK" ? "MouseRight" : actionType === "MOVE" ? "MouseMove" : "MouseLeft";

    this.onActionCallback(new Action(actionName, actionType, worldPos));
  }

  private mouseCoordinatesElement(event: MouseEvent): Vector2 {
    const rect = this.element.getBoundingClientRect();
    const x = (event.clientX - rect.left);
    const y = (event.clientY - rect.top);
    return new Vector2(x, y);
  }
}
