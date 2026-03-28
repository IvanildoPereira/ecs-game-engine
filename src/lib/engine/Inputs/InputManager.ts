import { Action } from "./Action";

export interface InputBinding {
  action: string;
  keys: string[][];
}

export class InputManager {
  private actionsMap = new Map<string, string[][]>();
  private activeInputs = new Set<string>();
  private activeBindings = new Map<string, string>();
  private listeners: ((action: Action) => void)[] = [];

  public setup(bindings: InputBinding[]): void {
    this.actionsMap.clear();
    for (const { action, keys } of bindings) {
      for (const combo of keys) {
        this.bind(action, combo);
      }
    }
  }

  public bind(action: string, keys: string[]): void {
    const combos = this.actionsMap.get(action) ?? [];
    const isDuplicate = combos.some(c => c.length === keys.length && c.every((k, i) => k === keys[i]));
    if (!isDuplicate) {
      combos.push(keys);
      this.actionsMap.set(action, combos);
    }
  }

  public handleRaw(raw: Action): void {
    if (raw.state === "START") this.activeInputs.add(raw.type);
    if (raw.state === "END")   this.activeInputs.delete(raw.type);

    if (raw.state === "HOLD" || raw.state === "END") {
      const locked = this.activeBindings.get(raw.type);
      if (locked) {
        this.dispatch(locked, raw);
        if (raw.state === "END") this.activeBindings.delete(raw.type);
      }
      return;
    }

    const match = this.findBestBinding(raw.type);
    if (match) {
      this.activeBindings.set(raw.type, match);
      this.dispatch(match, raw);
    }
  }

  private findBestBinding(triggerKey: string): string | null {
    let best: { action: string; count: number } | null = null;

    for (const [action, combos] of this.actionsMap) {
      for (const combo of combos) {
        const satisfied =
          combo.includes(triggerKey) &&
          combo.every(k => this.activeInputs.has(k) || k === triggerKey);

        if (satisfied && (!best || combo.length > best.count)) {
          best = { action, count: combo.length };
        }
      }
    }

    return best?.action ?? null;
  }

  private dispatch(action: string, raw: Action): void {
    const mapped = new Action({ ...raw, name: action });
    this.listeners.forEach(l => l(mapped));
  }

  public onAction(callback: (action: Action) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }
}