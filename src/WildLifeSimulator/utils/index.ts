import { TransformComponent } from "@lib/components";
import SpatialGrid from "@lib/systems/Physics/SpartialGrid";
import Vector2 from "@lib/systems/Physics/Vector2";

export const trySpawn = (grid: SpatialGrid, size: Vector2, maxAttempts = 50) => {
  const worldSize = grid.getGridSize();
  const worldWidth = worldSize.columns * worldSize.cellSize;
  const worldHeight = worldSize.rows * worldSize.cellSize;
    for (let i = 0; i < maxAttempts; i++) {
    const position = new Vector2(
      Math.random() * (worldWidth - size.x),
      Math.random() * (worldHeight - size.y)
    );

    const fakeTransform = new TransformComponent({
        position,
        size
    });

    if (grid.isAreaFree(fakeTransform)) {
      return position;
    }
  }
  return null;
}