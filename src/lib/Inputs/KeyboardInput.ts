import { Action } from "./Action";

export class KeyboardInput {
    private onActionCallback: (action: Action) => void;
  
    constructor(onActionCallback: (action: Action) => void) {
      this.onActionCallback = onActionCallback;
      this.addEventListeners();
    }
  
    private addEventListeners(): void {
      window.addEventListener("keydown", (event) => this.handleKey(event, "START"));
      window.addEventListener("keyup", (event) => this.handleKey(event, "END"));
    }
  
    private handleKey(event: KeyboardEvent, actionType: string): void {
      const actionName = event.key;
      if (actionName) {
        this.onActionCallback(new Action(actionName, actionType));
      }
    }
  }
  