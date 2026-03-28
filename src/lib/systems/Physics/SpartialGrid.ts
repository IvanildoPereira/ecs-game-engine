import TransformComponent from "@lib/components/TransformComponent";
import { IEntity } from "@lib/engine/ecs/Entity";

interface SpatialGridConfig {
  rows: number,
  columns: number,
  size: number
}

export default class SpatialGrid {
  private rows: number = 0;
  private columns: number = 0;
  private size: number = 0;
  private grid: Set<IEntity>[][] = [];
  private entityCells = new WeakMap<IEntity, { x: number, y: number }[]>();

  constructor(configs?: SpatialGridConfig) {
    configs && this.init(configs);
  }

  public getGridSize(): { rows: number, columns: number, cellSize: number } {
    return {
      rows: this.rows,
      columns: this.columns,
      cellSize: this.size
    }
  }

  public init(configs: SpatialGridConfig): void {
    this.rows = configs.rows;
    this.columns = configs.columns;
    this.size = configs.size;
    this.clear()
  }

  private getCells(rectBound: TransformComponent): {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
  } {
    if (!rectBound?.position || !rectBound?.size) {
      throw new Error("Invalid TransformComponent: missing position or size");
    }
    const { position, size } = rectBound;
    const startX = Math.max(0, Math.floor(position.x / this.size));
    const startY = Math.max(0, Math.floor(position.y / this.size));
    const endX = Math.min(this.columns, Math.ceil((position.x + size.x) / this.size));
    const endY = Math.min(this.rows, Math.ceil((position.y + size.y) / this.size));

    return { startX, startY, endX, endY };
  }

  add(entity: IEntity): void {
    const transform = entity.getComponent(TransformComponent);
    if (!transform) return;

    if (this.entityCells.has(entity)) {
      this.remove(entity);
    }

    const { startX, startY, endX, endY } = this.getCells(transform);
    const cells: { x: number, y: number }[] = [];

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const cell = this.grid[x][y];
        cell.add(entity);
        cells.push({ x, y });
      }
    }

    this.entityCells.set(entity, cells);
  }

  update(entity: IEntity): void {
    this.remove(entity);
    this.add(entity);
  }

  remove(entity: IEntity): void {
    const cells = this.entityCells.get(entity);
    if (!cells) return;

    for (const { x, y } of cells) {
      const cell = this.grid[x][y];
      cell.delete(entity)
    }

    this.entityCells.delete(entity);
  }

  getNeighborhoods(
    rectBound: TransformComponent,
    excludeEntity?: IEntity,
    filterFn?: (entity: IEntity) => boolean
  ): IEntity[] {
    const { startX, startY, endX, endY } = this.getCells(rectBound);
    const entitiesSet = new Set<IEntity>();

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        this.grid[x][y].forEach((el) => {
          if (el !== excludeEntity && (!filterFn || filterFn(el))) {
            entitiesSet.add(el);
          }
        });
      }
    }

    return Array.from(entitiesSet);
  }

  isAreaFree(transform: TransformComponent, filterFn?: (entity: IEntity) => boolean): boolean {
    const { startX, startY, endX, endY } = this.getCells(transform);
    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        for (const entity of this.grid[x][y]) {
          if (!filterFn || filterFn(entity)) return false;
        }
      }
    }
    return true;
  }

  clear(): void {
    this.grid = Array.from({ length: this.columns }, () =>
      Array.from({ length: this.rows }, () => new Set<IEntity>())
    );
    this.entityCells = new Map();
  }
}