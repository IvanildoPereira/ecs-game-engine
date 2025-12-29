import TransformComponent from "../RPGGame/components/TransformComponent";
import { IEntity } from "./ecs/Entity";

interface SpatialGridConfig {
  rows: number,
  columns: number,
  size: number
}

export default class SpatialGrid {
  private rows: number = 0;
  private columns: number = 0;
  private size: number = 0;
  private grid: IEntity[][][] = [];

  constructor(configs?: SpatialGridConfig) {
    configs && this.init(configs);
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
    if (!transform) {
      console.warn(`Entity ${entity} lacks TransformComponent, skipping add`);
      return;
    }
    const { startX, startY, endX, endY } = this.getCells(transform);

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        if (!this.grid[x][y].includes(entity)) {
          this.grid[x][y].push(entity);
        }
      }
    }
  }

  update(entity: IEntity): void {
    this.remove(entity);
    this.add(entity);
  }

  remove(entity: IEntity): void {
    const transform = entity.getComponent(TransformComponent);
    if (!transform) {
      console.warn(`Entity ${entity} lacks TransformComponent, skipping remove`);
      return;
    }
    const { startX, startY, endX, endY } = this.getCells(transform);

    for (let y = startY; y < endY; y++) {
      for (let x = startX; x < endX; x++) {
        const cell = this.grid[x][y];
        const index = cell.indexOf(entity);
        if (index !== -1) {
          cell.splice(index, 1);
        }
      }
    }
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

  clear(): void {
     this.grid = Array.from({ length: this.columns }, () =>
      Array.from({ length: this.rows }, () => [])
    );
  }
}