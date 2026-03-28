import { Action, ActionState } from "./Action";

export class KeyboardInput {
  private onActionCallback: (action: Action) => void;
  private keysDown: Set<string> = new Set();

  constructor(onActionCallback: (action: Action) => void) {
    this.onActionCallback = onActionCallback;
    this.addEventListeners();
  }

  private addEventListeners(): void {
    window.addEventListener("keydown", (e) => {
      if (this.keysDown.has(e.code)) return; 
      this.keysDown.add(e.code);
      this.handleKey(e.code, "START");
    });

    window.addEventListener("keyup", (e) => {
      this.keysDown.delete(e.code);
      this.handleKey(e.code, "END");
    });
  }

  private handleKey(code: string, state: ActionState): void {
    this.onActionCallback(new Action({ name: "Keyboard", type: code, state,}));
  }
}
