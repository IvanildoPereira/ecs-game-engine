import Vector2 from "@lib/systems/Physics/Vector2";
import { Action, ActionState } from "./Action";

export class GamepadInput {
  private onActionCallback: (action: Action) => void;
  private animationFrameId: number | null = null;
  private previousButtons: boolean[] = [];
  private previousAxes: number[] = [];
  private deadzone: number;

  private static readonly BUTTON_MAP: Record<number, string> = {
    0: "GP_A", 1: "GP_B", 2: "GP_X", 3: "GP_Y",
    4: "GP_LB", 5: "GP_RB", 6: "GP_LT", 7: "GP_RT",
    8: "GP_SELECT", 9: "GP_START", 10: "GP_LS", 11: "GP_RS",
    12: "GP_DPAD_UP", 13: "GP_DPAD_DOWN", 14: "GP_DPAD_LEFT", 15: "GP_DPAD_RIGHT",
  };

  private static readonly AXIS_MAP: Record<string, [number, number]> = {
    GP_AXIS_LEFT: [0, 1],
    GP_AXIS_RIGHT: [2, 3],
  };

  private static readonly AXIS_THRESHOLD = 0.01;

  constructor(onActionCallback: (action: Action) => void, deadzone: number = 0.1) {
    this.onActionCallback = onActionCallback;
    this.deadzone = deadzone;
    this.addEventListeners();
    this.startPolling();
  }

  private addEventListeners(): void {
    window.addEventListener("gamepadconnected", (e) => {
      console.log(`Gamepad connected: ${e.gamepad.id}`);
      this.onActionCallback(new Action({ name: "Gamepad", type: "GP_CONNECTED", state: "START" }));
    });
    window.addEventListener("gamepaddisconnected", (e) => {
      console.log(`Gamepad disconnected: ${e.gamepad.id}`);
      this.onActionCallback(new Action({ name: "Gamepad", type: "GP_DISCONNECTED", state: "END" }));
    });
  }

  private startPolling(): void {
    const poll = () => { this.poll(); this.animationFrameId = requestAnimationFrame(poll); };
    this.animationFrameId = requestAnimationFrame(poll);
  }

  private poll(): void {
    const gp = navigator.getGamepads().find((gp) => gp !== null) ?? null;
    if (!gp) return;
    this.pollButtons(gp);
    this.pollAxes(gp);
  }

  private pollButtons(gp: Gamepad): void {
    gp.buttons.forEach((button, index) => {
      const type = GamepadInput.BUTTON_MAP[index] ?? `GP_BUTTON_${index}`;
      const wasDown = this.previousButtons[index] ?? false;
      const isDown = button.pressed;
      const state: ActionState | null =
        !wasDown && isDown ? "START" :
        wasDown && isDown ? "HOLD" :
        wasDown && !isDown ? "END" : null;

      if (state) this.onActionCallback(new Action({ name: "Gamepad", type, state }));
      this.previousButtons[index] = isDown;
    });
  }

  private pollAxes(gp: Gamepad): void {
    for (const [axisName, [hIndex, vIndex]] of Object.entries(GamepadInput.AXIS_MAP)) {
      const rawX = gp.axes[hIndex] ?? 0;
      const rawY = gp.axes[vIndex] ?? 0;

      const x = Math.abs(rawX) > this.deadzone ? rawX : 0;
      const y = Math.abs(rawY) > this.deadzone ? rawY : 0;

      const prevX = this.previousAxes[hIndex] ?? 0;
      const prevY = this.previousAxes[vIndex] ?? 0;

      const wasZero = prevX === 0 && prevY === 0;
      const isZero = x === 0 && y === 0;
      const changed = Math.abs(x - prevX) > GamepadInput.AXIS_THRESHOLD ||
        Math.abs(y - prevY) > GamepadInput.AXIS_THRESHOLD;

      if (changed || (!isZero && !wasZero)) {
        const state: ActionState =
          wasZero && !isZero ? "START" :
          !wasZero && isZero ? "END" : "HOLD";

        this.onActionCallback(new Action({
          name: "Gamepad",
          type: axisName,
          position: new Vector2(x, y),
          payload: { delta: new Vector2(x, y) },
          state,
        }));
      }

      this.previousAxes[hIndex] = x;
      this.previousAxes[vIndex] = y;
    }
  }

  public destroy(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }
}