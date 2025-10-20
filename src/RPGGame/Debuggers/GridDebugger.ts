import { BaseDebugger, DebuggerArgs } from "../../lib/DebuggerManager/index";

type GridDebuggerConfig = {
    columns: number;
    rows: number;
    cellSize: number;
    isActive?: boolean
};

export default class GridDebugger extends BaseDebugger {
    componentsRequired = new Set<Function>([]);
    private columns: number;
    private rows: number;
    private cellSize: number;

    constructor(config: GridDebuggerConfig) {
        super(config.isActive);
        this.columns = config.columns;
        this.rows = config.rows;
        this.cellSize = config.cellSize;
    }

    update({ctx}: DebuggerArgs): void {
        ctx.save();
        
        ctx.strokeStyle = "rgba(0,0,0,0.3)";
        ctx.lineWidth = 1;
        ctx.fillStyle = "rgba(0,0,0, 0.8)";
        ctx.font = "6px";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Draw grid and coordinates
        for (let col = 0; col < this.columns; col++) {
            for (let row = 0; row < this.rows; row++) {
                const x = col * this.cellSize;
                const y = row * this.cellSize;

                // Draw cell rectangle
                ctx.strokeRect(x, y, this.cellSize, this.cellSize);

                // Draw coordinates in the center
                ctx.fillText(`(${col},${row})`, x + this.cellSize / 2, y + this.cellSize / 2);
            }
        }

        ctx.restore();
    }
}
