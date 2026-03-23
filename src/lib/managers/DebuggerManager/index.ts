import ECS from "@lib/engine/ecs/ECS";

export interface DebuggerArgs {
    ctx: CanvasRenderingContext2D,
    ecs?: ECS
}

export abstract class BaseDebugger {
    public isActive: boolean
    constructor(isActive = true) {
        this.isActive = isActive
    }
    public abstract update(args: DebuggerArgs): void
}

export class DebuggerManager{
    private debuggers: Set<BaseDebugger> = new Set();
    
    addDebugger(debbuger: BaseDebugger){
        this.debuggers.add(debbuger)
    }

    removeDebugger(debbuger: BaseDebugger){
        this.debuggers.add(debbuger)
    }

    update(args: DebuggerArgs){
        for (const debug of this.debuggers) {
            debug.isActive && debug.update(args)
        }
    }
}

export const debuggerManager = new DebuggerManager()
