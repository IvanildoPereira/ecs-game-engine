import ECS from "../ecs/ECS";
import Vector2 from "../lib/Vector2";
import SpriteComponent from "./components/SpriteComponent";
import TransformComponent from "./components/TransformComponent";
import { ILevelConfig } from "./scenes/scripts/level1_config";

export const loadLevel = async (levelData: ILevelConfig, ecs: ECS) => {
    buildTilemap(levelData.map_config, ecs);
}

const buildTilemap = async(levelData: ILevelConfig['map_config'], ecs: ECS) => {
    const { src, walls, tile_size, maps } = levelData;

    const image = await loadImage(src);

    const sheetColumns = Math.floor(image.width / tile_size.width);
    const sheetRows = Math.floor(image.height / tile_size.height);

    for (let i = 0; i < maps.length; i++) {
        const map = maps[i];
        const mapWidth = map.spots[0].length;
        const mapHeight = map.spots.length;

        for (let row = 0; row < mapHeight; row++) {
            for (let col = 0; col < mapWidth; col++) {
                const tileIndex = map.spots[row][col];
                if (tileIndex === -1) continue; // Skip empty tiles

                const tilePosition = new Vector2(col * tile_size.width, row * tile_size.height);
                const tileSize = new Vector2(tile_size.width, tile_size.height)

                const newTile = ecs.addEntity()

                const sprite = new SpriteComponent({
                    resource: { isLoaded: true, image },
                    frameSize: new Vector2(tile_size.width, tile_size.height),
                    currentFrame: tileIndex,
                    sheetColumns,
                    sheetRows,
                    order: map.order,
                })

                newTile.addComponent(new TransformComponent({
                    position: tilePosition,
                    size: tileSize
                }))

                newTile.addComponent(sprite)

            }
        }
    }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
}