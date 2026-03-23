import ECS from "@lib/engine/ecs/ECS";
import { resourceManager } from "@lib/managers/ResourceManager";
import * as ComponentList from "../components/index";
import { ILevelConfig } from "../scripts/level1_config";
import { AnimalFactory } from "../factory/AnimalFactory";
import { SPECIES_ENUM } from "../bio";
import Vector2 from "@lib/systems/Physics/Vector2";

const componentClasses: Record<string, any> = {
   ...ComponentList,
};

export const loadLevel = async (levelData: ILevelConfig, ecs: ECS) => {
    await loadAssets(levelData.assets)
    buildTilemap(levelData.map_config, ecs);
    levelData.entities.forEach((entity) => buildEntity(entity, ecs))
    const animalFactory = new AnimalFactory(ecs)
    Array.from({ length: 5 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.RABBIT, new Vector2(200, 500))
    })
    Array.from({ length: 2 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.FOX, new Vector2(400, 500))
    })
    Array.from({ length: 1 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.BOAR, new Vector2(200, 500))
    })
    Array.from({ length: 5 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.DEER, new Vector2(600, 500))
    })
    Array.from({ length: 5 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.BIRD, new Vector2(600, 500))
    })
}

const loadAssets = async (assets: ILevelConfig['assets'] = {}) => {
    await Promise.all([
        ...assets.images?.map((image) =>
            resourceManager.addImage(image.name, image.src)
        ),
    ]);
}

const buildEntity = (entity: ILevelConfig['entities'][0], ecs: ECS) => {
    const newEntity = ecs.addEntity()
    newEntity.name = entity.name
    entity.components.forEach((component) => {
        const ComponentClass = componentClasses[component.type];
        if (!ComponentClass) {
            console.warn(`Component ${component.type} not found`);
            return;
        }

        if (component.type === 'SpriteComponent') {
            component.config.resource = resourceManager.getImage(component.config.resourceName);
            delete component.config.resourceName;
        }
        ecs.addComponent(newEntity, new ComponentClass(component.config));
    })
}

const buildTilemap = async (levelData: ILevelConfig['map_config'], ecs: ECS) => {
    const { spritesheetName, walls, tile_size, maps } = levelData;

    const image = resourceManager.getImage(spritesheetName);

    if (!image) return;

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

                const tilePosition = { x: col * tile_size.width, y: row * tile_size.height };
                const tileSize = { x: tile_size.width, y: tile_size.height }

                const newTile = ecs.addEntity()

                const sprite = new ComponentList.SpriteComponent({
                    resource: image,
                    currentFrame: tileIndex,
                    sheetColumns,
                    sheetRows,
                    order: map.order,
                })

                ecs.addComponent(newTile, new ComponentList.TransformComponent({
                    position: tilePosition,
                    size: tileSize
                }))

                ecs.addComponent(newTile, sprite)

            }
        }
    }

    const mergedRects = mergeTilemapWalls(walls, tile_size.width);

    mergedRects.forEach(rect => {
        const wallEntity = ecs.addEntity();
        ecs.addComponent(wallEntity, new ComponentList.TransformComponent({
            position: { x: rect.x, y: rect.y },
            size: { x: rect.width, y: rect.height }
        }));
        ecs.addComponent(wallEntity, new ComponentList.BoxColliderComponent({
            size: { x: rect.width, y: rect.height },
            isTrigger: false
        }));
    });
}

type Rect = { x: number; y: number; width: number; height: number };

function mergeTilemapWalls(tilemap: number[][], tileSize: number = 1): Rect[] {
    const rows = tilemap.length;
    const cols = tilemap[0].length;
    const rects: Rect[] = [];
    const spans: Array<Array<{ start: number; end: number }>> = [];

    // Step 1: Find horizontal spans of walls in each row
    for (let y = 0; y < rows; y++) {
        spans[y] = [];
        let start = -1;
        for (let x = 0; x < cols; x++) {
            const isWall = tilemap[y][x] === 0;
            if (isWall && start === -1) start = x;
            if ((!isWall || x === cols - 1) && start !== -1) {
                const end = (!isWall ? x - 1 : x);
                spans[y].push({ start, end });
                start = -1;
            }
        }
    }

    // Step 2: Merge vertical spans
    const visited = Array.from({ length: rows }, () => Array(spans[0].length).fill(false));

    for (let y = 0; y < rows; y++) {
        for (let s = 0; s < spans[y].length; s++) {
            if (visited[y][s]) continue;

            let { start, end } = spans[y][s];
            let height = 1;

            // Expand downward
            for (let ny = y + 1; ny < rows; ny++) {
                const match = spans[ny].find(span => span.start === start && span.end === end);
                if (match) {
                    visited[ny][spans[ny].indexOf(match)] = true;
                    height++;
                } else break;
            }

            visited[y][s] = true;
            rects.push({
                x: start * tileSize,
                y: y * tileSize,
                width: (end - start + 1) * tileSize,
                height: height * tileSize
            });
        }
    }

    return rects;
}
