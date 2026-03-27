import ECS from "@lib/engine/ecs/ECS";
import { resourceManager } from "@lib/managers/ResourceManager";
import * as ComponentList from "../components/index";
import { ILevelConfig } from "../scripts/level1_config";
import { AnimalFactory } from "../factory/AnimalFactory";
import { SPECIES_ENUM } from "../bio";
import Vector2 from "@lib/systems/Physics/Vector2";
import { MapsSpots } from "../assets";

const componentClasses: Record<string, any> = {
    ...ComponentList,
};

export const loadLevel = async (levelData: ILevelConfig, ecs: ECS) => {
    await loadAssets(levelData.assets)
    buildTilemap(levelData.map_config, ecs);
    levelData.entities.forEach((entity) => buildEntity(entity, ecs))
    const animalFactory = new AnimalFactory(ecs)
    Array.from({ length: 10 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.RABBIT, new Vector2(200, 500))
    })
    Array.from({ length: 2 }, (_, index) => index).forEach((rabbit) => {
        //animalFactory.create(SPECIES_ENUM.FOX, new Vector2(400, 500))
    })
    Array.from({ length: 1 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.BOAR, new Vector2(200, 500))
    })
    Array.from({ length: 3 }, (_, index) => index).forEach((rabbit) => {
        animalFactory.create(SPECIES_ENUM.DEER, new Vector2(600, 500))
    })
    Array.from({ length: 2 }, (_, index) => index).forEach((rabbit) => {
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
    const { spritesheetName, tile_size, maps } = levelData;

    const image = resourceManager.getImage(spritesheetName);
    if (!image) return;

    const sheetColumns = Math.floor(image.width / tile_size.width);
    const sheetRows = Math.floor(image.height / tile_size.height);

    const collisionMap = buildCollisionMap(MapsSpots.tiles.tiles);

    for (let m = 0; m < maps.length; m++) {
        const map = maps[m];
        const mapWidth =  40;

        const collidableGrid = [];

        for (let i = 0; i < map.spots.length; i++) {
            const tileIndex = map.spots[i];
            if (tileIndex <= 0) {
                collidableGrid[i] = false;
                continue;
            }

            const col = i % mapWidth;
            const row = Math.floor(i / mapWidth);

            const localId = tileIndex - 1;

            const newTile = ecs.addEntity();

            ecs.addComponent(newTile, new ComponentList.TransformComponent({
                position: {
                    x: col * tile_size.width,
                    y: row * tile_size.height
                },
                size: {
                    x: tile_size.width,
                    y: tile_size.height
                }
            }));

            ecs.addComponent(newTile, new ComponentList.SpriteComponent({
                resource: image,
                currentFrame: localId,
                sheetColumns,
                sheetRows,
                order: map.order,
            }));

            collidableGrid[i] = collisionMap.get(localId) === true;
        }

        const rects = mergeRectangles(collidableGrid, mapWidth);

        rects.forEach(rect => {
            const entity = ecs.addEntity();

            ecs.addComponent(entity, new ComponentList.TransformComponent({
                position: {
                    x: rect.x * tile_size.width,
                    y: rect.y * tile_size.height
                },
                size: {
                    x: rect.width * tile_size.width,
                    y: rect.height * tile_size.height
                }
            }));

            ecs.addComponent(entity, new ComponentList.BoxColliderComponent({
                size: {
                    x: rect.width * tile_size.width,
                    y: rect.height * tile_size.height
                },
                isTrigger: false
            }));
        });
    }
};

const buildCollisionMap = (tiles: any) => {
    const map = new Map();

    tiles.forEach((tile: any) => {
        const collide = tile.properties?.find((p: any) => p.name === "collideble");
        map.set(tile.id, collide?.value === true);
    });

    return map;
};

type Rect = { x: number; y: number; width: number; height: number };

const mergeRectangles = (grid: boolean[], width: number): Rect[] => {
    const height = Math.ceil(grid.length / width);
    const visited = new Array(grid.length).fill(false);
    const rects = [];

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const i = y * width + x;

            if (!grid[i] || visited[i]) continue;

            // expand width
            let w = 0;
            while (x + w < width && grid[y * width + (x + w)] && !visited[y * width + (x + w)]) {
                w++;
            }

            // expand height
            let h = 1;
            let done = false;

            while (y + h < height && !done) {
                for (let k = 0; k < w; k++) {
                    const idx = (y + h) * width + (x + k);
                    if (!grid[idx] || visited[idx]) {
                        done = true;
                        break;
                    }
                }
                if (!done) h++;
            }

            // mark visited
            for (let dy = 0; dy < h; dy++) {
                for (let dx = 0; dx < w; dx++) {
                    visited[(y + dy) * width + (x + dx)] = true;
                }
            }

            rects.push({ x, y, width: w, height: h });
        }
    }

    return rects;
};
